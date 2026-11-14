const express = require("express");
const app = express();


const cookieParser = require('cookie-parser');


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


const authRoutes = require('./routes/authRoutes');
const authMiddleware = require("./middlewares/authMiddleware");


const rolesMiddleware = require("./middlewares/rolesMiddleware");


app.use('/api', authRoutes);
app.get("/api/perfil", authMiddleware.tokenValidation, (req, res) => {
 res.json({ mensagem: `Bem-vindo, ${req.user.email}!` });
});




app.get("/api/admin", rolesMiddleware.authorize(['admin']), (_req, res) => {
 res.json({ mensagem: "Bem-vindo, administrador!" });
});




app.get("/api/student", rolesMiddleware.authorize(['student', 'admin']), (req, res) => {
 res.json({ mensagem: `Bem-vindo, ${req.user.email}!` });
});








const swaggerDocument = require('./docs/swagger.json')
const swaggerUi = require('swagger-ui-express');




app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.listen(3000, () => console.log("Server running on port 3000"));



