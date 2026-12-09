import {useState} from 'react'
import {Link} from 'react-router-dom'
import {Leaf} from 'lucide-react'
import {request} from '../services/api'
import './Auth.css'
export default function Register(){const [form,setForm]=useState({fullName:'',phone:'',role:'farmer',email:'',password:'',confirmPassword:''});const [error,setError]=useState('');const [success,setSuccess]=useState('');const [busy,setBusy]=useState(false)
async function submit(e){e.preventDefault();setError('');setSuccess('');if(form.password!==form.confirmPassword)return setError('Passwords do not match.');setBusy(true);try{await request('/api/auth/register',{method:'POST',body:JSON.stringify(form)});setSuccess('Account created. You can now log in.')}catch(err){setError(err.message)}finally{setBusy(false)}}
return <section className="auth-screen"><div className="auth-layout"><aside className="auth-aside"><div><Link to="/" className="brand"><span className="brand-mark"><Leaf/></span><span>Krishi<span>Connect</span><small>GROWING TOGETHER</small></span></Link><h2>Be part of a stronger farming network.</h2><p>Create your account to explore products, connect with the agricultural community and list your own products.</p></div><span className="auth-aside-note">Connecting Farmers. Empowering Agriculture.</span></aside><div className="auth-panel"><span className="eyebrow">JOIN OUR COMMUNITY</span><h1>Create your account</h1><p className="auth-subtitle">A few details to get you started.</p><form className="form-stack" onSubmit={submit}><div className="field"><label>Full name</label><input placeholder="Your full name" value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} required/></div><div className="field"><label>Phone number</label>
<input
  type="tel"
  placeholder="10-digit phone number"
  value={form.phone}
  onChange={e => setForm({...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
  pattern="[0-9]{10}"
  title="Please enter a valid 10-digit phone number"
  required
/></div>
<div className="field"><label>Account type</label><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="farmer">Farmer</option><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="vendor">Agro Vendor</option></select></div><div className="field"><label>Email address</label><input type="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div><div className="field"><label>Password</label><input type="password" placeholder="Create a password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></div><div className="field"><label>Confirm password</label><input type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={e=>setForm({...form,confirmPassword:e.target.value})} required/></div>{error&&<div className="form-message">{error}</div>}{success&&<div className="form-message success">{success}</div>}<button className="primary-btn" disabled={busy}>{busy?'Creating account...':'Create account'}</button></form><p className="auth-bottom">Already registered? <Link to="/login">Login</Link></p></div></div></section>}