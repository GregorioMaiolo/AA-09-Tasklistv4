const userService = require('../service/user-service');
const { regenerateUserSession } = require('../middleware/auth-middleware');

exports.getLogin = (req, res) => {
    if (req.currentUser) {
        return res.redirect('/');
    }

    res.render('login', { error: null });
};

exports.login = async (req, res) => {
    if (req.currentUser) {
        return res.redirect('/');
    }

    const email = typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password = typeof req.body.password === 'string'
        ? req.body.password
        : '';

    try {
        const user = await userService.authenticateUser(email, password);
        if (!user) {
            return res.status(401).render('login', {
                error: 'E-Mail-Adresse oder Passwort ist falsch.'
            });
        }

        await regenerateUserSession(req, user.id);
        res.redirect('/');
    } catch (error) {
        console.error('Die Anmeldung ist fehlgeschlagen:', error);
        res.status(503).render('login', {
            error: 'Die Anmeldung ist momentan nicht möglich. Bitte versuchen Sie es später erneut.'
        });
    }
};

exports.logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Die Session konnte nicht beendet werden:', error);
            return res.status(503).send('Die Abmeldung ist momentan nicht möglich.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
};
