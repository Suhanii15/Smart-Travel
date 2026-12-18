const express = require("express");
const passport = require("../config/passport");
const { generateToken } = require("../lib/utils");
const router = express.Router();

const getClientUrl = () =>
  (process.env.CLIENT_URL || "https://smart-travel-alpha.vercel.app").replace(/\/$/, "");

const getCallbackUrl = (req) => {
  if (process.env.GOOGLE_CALLBACK_URL) {
    return process.env.GOOGLE_CALLBACK_URL;
  }
  if (process.env.RENDER_EXTERNAL_URL) {
    return `${process.env.RENDER_EXTERNAL_URL.replace(/\/$/, "")}/api/auth/google/callback`;
  }
  return `${req.protocol}://${req.get("host")}/api/auth/google/callback`;
};

router.get("/google", (req, res, next) => {
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
    callbackURL: getCallbackUrl(req),
  })(req, res, next);
});

router.get("/google/callback", (req, res, next) => {
  passport.authenticate("google", { session: false, callbackURL: getCallbackUrl(req) }, (err, user) => {
    const clientUrl = getClientUrl();
    if (err || !user) {
      return res.redirect(`${clientUrl}/login?error=google_auth_failed`);
    }
    const token = generateToken(user._id);
    return res.redirect(
      `${clientUrl}/auth/google/success?token=${token}&name=${encodeURIComponent(user.name)}&id=${user._id}`
    );
  })(req, res, next);
});

module.exports = router;