import api from '../api/axiosConfig';

/**
 * Authenticate a user against the MockAPI users collection.
 *
 * MockAPI returns an array when filtering by a query param, so we fetch by
 * username and then verify the password locally.
 *
 * @param {string} username
 * @param {string} password
 * @returns {Promise<object>} the matched user (without exposing the password)
 */
export const login = async (username, password) => {
  const { data } = await api.get('/users', {
    params: { username },
  });

  const users = Array.isArray(data) ? data : [data];
  const user = users.find(
    (u) => u && String(u.username).toLowerCase() === String(username).toLowerCase()
  );

  if (!user) {
    throw new Error('Invalid username or password');
  }

  if (String(user.password) !== String(password)) {
    throw new Error('Invalid username or password');
  }

  // Never return the plain password to the rest of the app.
  const { password: _ignored, ...safeUser } = user;
  return safeUser;
};

/**
 * Optionally register a new user (helpful for testing against MockAPI).
 */
export const register = async ({ username, password, name }) => {
  const { data } = await api.post('/users', { username, password, name });
  const { password: _ignored, ...safeUser } = data;
  return safeUser;
};
