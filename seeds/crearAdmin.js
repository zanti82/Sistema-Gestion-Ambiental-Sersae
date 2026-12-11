// Carga las variables del archivo .env
require('dotenv').config();

// Librerias y modelo que vamos a usar
const mongoose = require('mongoose');  // conexion a MongoDB
const bcrypt = require('bcryptjs');    // encripta la contraseña
const User = require('../models/User'); // modelo de usuario

async function crearAdmin() {

    // Leemos los datos del admin desde el .env
    const adminNombre = process.env.ADMIN_NOMBRE || 'Administrador'; // nombre por defecto
    const adminEmail = process.env.ADMIN_EMAIL;                     // email del admin
    const adminPassword = process.env.ADMIN_PASSWORD;               // contraseña del admin

    // Revisamos que existan el email y la contraseña
    if (!adminEmail || !adminPassword) {
        console.log('Falta ADMIN_EMAIL o ADMIN_PASSWORD en el .env');
        return;
    }

    // Conectamos a MongoDB con la URI del .env
    await mongoose.connect(process.env.MONGO_URI);

    // Si ese email ya existe, no creamos otro admin
    const usuarioExistente = await User.findOne({ email: adminEmail });
    if (usuarioExistente !== null) {
        console.log('Ese email ya existe. No se creó nada.');
        await mongoose.disconnect();
        return;
    }

    // Encriptamos la contraseña igual que en register
    const salt = await bcrypt.genSalt(10);
    const passwordEncriptado = await bcrypt.hash(adminPassword, salt);

    // Guardamos el admin en la base de datos
    await User.create({
        nombre: adminNombre,              // nombre del admin
        email: adminEmail,                // email del admin
        password: passwordEncriptado,     // contraseña encriptada
        rol: 'admin'                      // rol admin
    });

    // Mensaje de éxito y cierre de la conexión
    console.log('Admin creado correctamente:', adminEmail);
    await mongoose.disconnect();
}

crearAdmin().catch(function (error) {
    // Si algo falla, mostramos el error
    console.log('Error al crear el admin:', error.message);
    process.exit(1);
});