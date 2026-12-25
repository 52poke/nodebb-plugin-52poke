'use strict';

const { createHash } = require('node:crypto');

exports.init = async () => {
	const user = nodebb.require('./src/user');
	const db = nodebb.require('./src/database');
	const verifier = nodebb.require('./src/password');
	const original = user.isPasswordCorrect;
	if (original.legacyMd5) {
		return;
	}

	user.isPasswordCorrect = async (uid, password, ip) => {
		if (await original(uid, password, ip)) {
			return true;
		}
		if (!uid || !password || typeof password !== 'string') {
			return false;
		}
		try {
			user.isPasswordValid(password, 0);
		} catch {
			return false;
		}
		const fields = await db.getObjectFields(`user:${uid}`, ['password', 'password:shaWrapped']);
		if (!fields.password || Number(fields['password:shaWrapped'])) {
			return false;
		}
		const digest = createHash('md5').update(password).digest('hex');
		if (!await verifier.compare(digest, fields.password, false)) {
			return false;
		}
		await user.setUserFields(uid, {
			password: await user.hashPassword(password),
			'password:shaWrapped': 1,
		});
		await user.auth.clearLoginAttempts(uid);
		return true;
	};
	user.isPasswordCorrect.legacyMd5 = true;
};
