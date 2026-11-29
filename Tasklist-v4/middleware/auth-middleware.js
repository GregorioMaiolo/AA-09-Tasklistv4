const userService = require('../service/user-service');

exports.regenerateUserSession = (req, userId) =>
    new Promise((resolve, reject) => {
        req.session.regenerate((regenerateError) => {
            if (regenerateError) {
                regenerateError.code = 'SESSION_ERROR';
                return reject(regenerateError);
            }

            req.session.userId = userId;
            req.session.save((saveError) => {
                if (saveError) {
                    saveError.code = 'SESSION_ERROR';
                    return reject(saveError);
                }

                resolve();
            });
        });
    });

exports.loadCurrentUser = async (req, res, next) => {
    res.locals.currentUser = null;
    req.currentUser = null;

    if (!req.session || !req.session.userId) {
        return next();
    }

    try {
        const user = await userService.getUserById(req.session.userId);
        if (!user) {
            req.session.destroy((error) => {
                if (error) {
                    console.error('Die ungültige Session konnte nicht entfernt werden:', error);
                }
            });
            res.clearCookie('connect.sid');
            return next();
        }

        req.currentUser = user;
        res.locals.currentUser = user;
        next();
    } catch (error) {
        console.error('Der angemeldete Benutzer konnte nicht geladen werden:', error);
        res.status(503).send('Die Benutzersitzung konnte nicht überprüft werden. Die Datenbank ist momentan nicht erreichbar.');
    }
};

exports.requireLogin = (req, res, next) => {
    if (!req.currentUser) {
        return res.redirect('/login');
    }
    next();
};

exports.requireAdmin = (req, res, next) => {
    if (!req.currentUser) {
        return res.redirect('/login');
    }

    if (req.currentUser.role !== 'admin') {
        return res.status(403).send('Zugriff verweigert.');
    }

    next();
};
