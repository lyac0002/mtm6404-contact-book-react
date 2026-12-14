import { useState, useEffect } from 'react'
import { createBrowserRouter, RouterProvider, Link, Outlet, useParams, useNavigate } from 'react-router-dom'
import { collection, query, orderBy, onSnapshot, doc, getDoc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import db from './db.js'
import './App.css'

function Layout() {
  return (
    <div className="container">
      <h1>Pink Contact Book ♡</h1>
      <p>Your favourite people, all in one place.</p>

      <nav>
        <Link to="/">My Contacts</Link>
        <Link to="/add">+ Add Contact</Link>
      </nav>

      <Outlet />
    </div>
  )
}

function Home() {
  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    const q = query(collection(db, 'contacts'), orderBy('lastName'))

    const unsubscribe = onSnapshot(q, snapshot => {
      const data = []

      snapshot.forEach(document => {
        data.push({
          id: document.id,
          firstName: document.data().firstName,
          lastName: document.data().lastName
        })
      })

      setContacts(data)
    })

    return unsubscribe
  }, [])

  const results = contacts.filter(contact =>
    (contact.firstName + ' ' + contact.lastName)
      .toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <h2>My Contacts</h2>

      <input
        placeholder="Search contacts..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {results.map(contact => (
        <div className="contact" key={contact.id}>
          <Link to={'/contact/' + contact.id}>
            {contact.firstName} {contact.lastName}
          </Link>
        </div>
      ))}

      {results.length === 0 && <p>No contacts found.</p>}
    </div>
  )
}

function Details() {
  const params = useParams()
  const navigate = useNavigate()
  const [contact, setContact] = useState(null)

  useEffect(() => {
    getDoc(doc(db, 'contacts', params.id))
      .then(document => {
        if (document.exists()) {
          setContact(document.data())
        }
      })
  }, [params.id])

  function deleteHandler() {
    deleteDoc(doc(db, 'contacts', params.id))
      .then(() => navigate('/'))
  }

  if (!contact) {
    return <p>Loading contact...</p>
  }

  return (
    <div className="contact">
      <h2>{contact.firstName} {contact.lastName}</h2>
      <p>Email: {contact.email}</p>
      <p>Phone: {contact.phone}</p>

      <Link to={'/edit/' + params.id}>Edit Contact</Link>

      <button onClick={deleteHandler}>
        Delete Contact
      </button>
    </div>
  )
}

function AddContact() {
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  function addHandler(e) {
    e.preventDefault()

    addDoc(collection(db, 'contacts'), {
      firstName: firstName,
      lastName: lastName,
      email: email,
      phone: phone
    }).then(document => {
      navigate('/contact/' + document.id)
    })
  }

  return (
    <div>
      <h2>Add Contact</h2>

      <form onSubmit={addHandler}>
        <label>First Name</label>
        <input
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
          required
        />

        <label>Last Name</label>
        <input
          value={lastName}
          onChange={e => setLastName(e.target.value)}
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Phone</label>
        <input
          type="tel"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />

        <button type="submit">Save Contact</button>
      </form>
    </div>
  )
}

function EditContact() {
  const params = useParams()
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    getDoc(doc(db, 'contacts', params.id))
      .then(document => {
        if (document.exists()) {
          setFirstName(document.data().firstName)
          setLastName(document.data().lastName)
          setEmail(document.data().email)
          setPhone(document.data().phone || '')
        }
      })
  }, [params.id])

  function updateHandler(e) {
    e.preventDefault()

    updateDoc(doc(db, 'contacts', params.id), {
      firstName: firstName,
      lastName: lastName,
      email: email,
      phone: phone
    }).then(() => {
      navigate('/contact/' + params.id)
    })
  }

  return (
    <div>
      <h2>Edit Contact</h2>

      <form onSubmit={updateHandler}>
        <label>First Name</label>
        <input
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
          required
        />

        <label>Last Name</label>
        <input
          value={lastName}
          onChange={e => setLastName(e.target.value)}
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Phone</label>
        <input
          type="tel"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />

        <button type="submit">Update Contact</button>
      </form>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/add', element: <AddContact /> },
      { path: '/contact/:id', element: <Details /> },
      { path: '/edit/:id', element: <EditContact /> }
    ]
  }
])

function App() {
  return <RouterProvider router={router} />
}

export default App