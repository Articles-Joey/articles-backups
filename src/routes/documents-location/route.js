export const GET = (req, res) =>
    res.json({ path: req.app.locals.documentsDir });
