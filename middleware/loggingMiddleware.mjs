export default ((req, res, next) => {
    console.log(`${req.method} -${req.url}from ${req.ip} `);
    next()
});