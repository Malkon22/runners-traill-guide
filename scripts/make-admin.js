require('dotenv').config({ path: require('path').join(__dirname, '../.env') })
const mongoose = require('mongoose')
const User = require('../models/user')

const email = process.argv[2]

async function main() {
  await mongoose.connect(process.env.MONGODB_URI)
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true })
  if (!user) {
    console.log('No se encontró usuario con email: ' + email)
  } else {
    console.log('Listo! ' + user.nombre + ' ahora es administrador.')
  }
  await mongoose.disconnect()
}

main().catch(console.error)