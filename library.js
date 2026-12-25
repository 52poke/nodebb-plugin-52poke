'use strict';

const nconf = nodebb.require('nconf');

exports.init = require('./md5-password').init;
exports.search = require('./search');

exports.mail = async (data) => {
	if (nconf.get('disableOutboundMail')) {
		data.cancel = true;
	}
	return data;
};
