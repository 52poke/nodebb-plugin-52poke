'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const plugin = require('./md5-password');

test('only a verified legacy login upgrades the hash and clears attempts', async (t) => {
	const fields = { password: 'old-hash', 'password:shaWrapped': 0 };
	const user = {
		isPasswordCorrect: t.mock.fn(async () => false),
		isPasswordValid() {},
		hashPassword: async password => 'current:' + password,
		setUserFields: async (uid, data) => Object.assign(fields, data),
		auth: { clearLoginAttempts: t.mock.fn() },
	};
	const compare = t.mock.fn(async (digest, hash, wrapped) =>
		digest === '5d41402abc4b2a76b9719d911017c592' && hash === 'old-hash' && !wrapped);
	const modules = {
		'./src/user': user,
		'./src/database': { getObjectFields: async () => fields },
		'./src/password': { compare },
	};
	global.nodebb = { require: name => modules[name] };
	t.after(() => { delete global.nodebb; });
	const original = user.isPasswordCorrect;
	await plugin.init();
	await plugin.init();
	assert.equal(await user.isPasswordCorrect(1, 'wrong', '::1'), false);
	assert.equal(fields.password, 'old-hash');
	assert.equal(user.auth.clearLoginAttempts.mock.callCount(), 0);
	assert.equal(await user.isPasswordCorrect(1, 'hello', '::1'), true);
	assert.deepEqual(fields, { password: 'current:hello', 'password:shaWrapped': 1 });
	assert.equal(user.auth.clearLoginAttempts.mock.callCount(), 1);
	assert.equal(await user.isPasswordCorrect(1, 'wrong', '::1'), false);
	assert.equal(compare.mock.callCount(), 2);
	assert.equal(original.mock.callCount(), 3);
});
