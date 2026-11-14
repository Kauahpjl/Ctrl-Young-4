const jwt = require("jsonwebtoken");


const users = [
 { email: "admin@example.com", password: "admin123", role: "admin" },
 { email: "student@example.com", password: "user123", role: "student" },
];

let refreshTokens = [];


const login = (req, res) => {
 const { email, password } = req.body;
 const user = users.find((u) => u.email === email && u.password === password);


 if (!user) {
   return res.status(401).json({ error: "Credenciais inválidas" });
 }


 const access = jwt.sign(
   { email: user.email, role: user.role },
   "secreta",
   { expiresIn: "1h" }
 );
 const refresh = jwt.sign({ email: user.email }, "refresh_secreta", {
   expiresIn: "7d",
 });


 refreshTokens.push(refresh);
 
  res.cookie('access', access, { httpOnly: true, secure: true, sameSite: 'Strict', maxAge: 3600000 });


  res.json({ access, refresh });

};

const refresh = (req, res) => {
 const { token } = req.body;
 if (!token) return res.status(401).json({ error: "Acesso negado" });
 if (!refreshTokens.includes(token))
   return res.status(403).json({ error: "Token inválido" });


 refreshTokens = refreshTokens.filter((rt) => rt !== token);


 try {
   const decoded = jwt.verify(token, "refresh_secreta");


   const newRefreshToken = jwt.sign({ email: decoded.email }, "refresh_secreta", {
     expiresIn: "7d",
   });
   


   const newAccessToken = jwt.sign({ email: decoded.email }, "secreta", {
     expiresIn: "15m",
   });


   res.json({ access: newAccessToken, refresh: newRefreshToken });
 } catch (error) {
   return res.status(403).json({ error: "Token inválido" });
 }
};


module.exports = { login, refresh };