# Legacy password migration for NodeBB

Enable this plugin on NodeBB 4.17.3 or later in the 4.x series for accounts imported with bcrypt hashes of hexadecimal MD5 digests. The normal NodeBB login checks run first. On a successful legacy login the plugin replaces the stored hash with NodeBB’s current password format. Accounts already marked `password:shaWrapped` use the normal verifier only.

The plugin wraps `User.isPasswordCorrect` at startup. Restart NodeBB after disabling it. Raw MD5 hashes are unsupported.
