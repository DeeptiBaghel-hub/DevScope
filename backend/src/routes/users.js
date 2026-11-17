const express = require('express');
const HttpError = require('../utils/HttpError');
const { isValidUsername } = require('../utils/validateUsername');

// GET /api/users/:username/profile  ->  everything the dashboard needs in ONE request.
function usersRouter({ profileService }) {
  const router = express.Router();

  router.get('/:username/profile', async (req, res, next) => {
    try {
      const { username } = req.params;
      if (!isValidUsername(username)) {
        throw new HttpError(400, 'invalid_username', 'That is not a valid GitHub username.');
      }
      const { data, cache } = await profileService.getProfile(username);
      res.set('X-Cache', cache); // HIT | MISS | STALE (handy for debugging and demos)
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = usersRouter;
