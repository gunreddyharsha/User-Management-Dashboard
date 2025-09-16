import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ id: null, name: "", email: "", phone: "", role: "" });
  const [meaasge,setmessage]=useState("")

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await axios.get("http://localhost:5000/api/users");
    setUsers(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) {
      let data=await axios.put(`http://localhost:5000/api/users/${form.id}`, form);
      setmessage(data.data.error)
    } else {
      let data=await axios.post("http://localhost:5000/api/users", form);
      console.log(data.data.error)
      setmessage(data.data.error)
    }
    setForm({ id: null, name: "", email: "", phone: "", role: "" });
    //setmessage("")
    fetchUsers();
  };

  const handleDelete = async (id) => {
    let data=await axios.delete(`http://localhost:5000/api/users/${id}`);
    setmessage(data.data.error)
    fetchUsers();
  };

  const handleEdit = (user) => setForm(user);

  return (
    <div className="container">
      <h1 className="title">User Management Dashboard</h1>

      <form className="form" onSubmit={handleSubmit}>
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="input" placeholder="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
        <button className="btn btn-submit" type="submit">{form.id ? "Update" : "Add"}</button>
      </form>
      <p className="taxt">{meaasge}</p>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>{u.role}</td>
              <td>
                <button className="btn-action btn-edit" onClick={() => handleEdit(u)}>Edit</button>
                <button className="btn-action btn-delete" onClick={() => handleDelete(u.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
   
    </div>
  );
}

export default App;
