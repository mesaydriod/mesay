import { createClient } from '@supabase/supabase-js'
import { createInterface } from 'node:readline/promises'

const rl = createInterface({ input: process.stdin, output: process.stdout })
const key = (await rl.question('Secret key: ')).trim()
const password = await rl.question('New admin password: ')
rl.close()

const supabase = createClient('https://zbyarrbmybzuokajruxo.supabase.co', key)
const { data, error } = await supabase.auth.admin.createUser({
  email: 'mesaymelese567@gmail.com',
  password,
  email_confirm: true
})

console.log(error ? 'ERROR: ' + error.message : 'CREATED: ' + data.user.email)