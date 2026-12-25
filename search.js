'use strict';

const db = nodebb.require('./src/database');

exports.chinese = async (query) => {
	if (!db.pool || !['topic', 'post'].includes(query.index) || !/\p{Script=Han}/u.test(query.content)) {
		return query;
	}
	const table = query.index === 'topic' ? 'searchtopic' : 'searchpost';
	const limit = query.limit || 500;
	const { rows } = await db.pool.query(`
		SELECT id FROM ${table}
		WHERE strpos(content, $1) > 0
		  AND ($2::text[] IS NULL OR uid = ANY($2))
		  AND ($3::text[] IS NULL OR cid = ANY($3))
		LIMIT $4`, [
		query.content,
		query.uid?.length ? query.uid : null,
		query.cid?.length ? query.cid : null,
		limit,
	]);
	query.ids = [...new Set(query.ids.concat(rows.map(row => row.id)))].slice(0, limit);
	return query;
};

exports.messages = async (payload) => {
	for (const row of payload.data) {
		row.rid = row.roomId;
	}
	return payload;
};
