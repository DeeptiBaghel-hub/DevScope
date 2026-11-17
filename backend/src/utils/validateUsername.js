// GitHub usernames: 1-39 chars, letters/digits/single hyphens, cannot start or end with a hyphen.
const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

const isValidUsername = (value) => typeof value === 'string' && USERNAME_RE.test(value);

module.exports = { isValidUsername };
