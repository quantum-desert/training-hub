// The edit lock. Viewing never needs a password.
//   null            → no lock, anyone can edit their own copy
//   "salt.hash"     → a code made on the site's "Edit password" page (#/password)
// Forgot the password? Set this back to null (or to a new code), build and deploy.
export const LOCK = "crC/NW7C1LYcYSLJ/i+beA==.EGXT2pzcdDgkTAxKFhEaeJgEW9mW2eX23u8A5Ic+t8E=";
