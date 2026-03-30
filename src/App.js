
import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyATLeqZBE3hYqcHGXykDhZHY6q4UpwwSSA",
  authDomain: "ipta-pay.firebaseapp.com",
  projectId: "ipta-pay",
  storageBucket: "ipta-pay.firebasestorage.app",
  messagingSenderId: "839670927499",
  appId: "1:839670927499:web:aefa52b35c4dd4d6a4448e",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const ADMIN_EMAIL = "veniamin.palamarchuk66@gmail.com"; // CHANGE THIS
const GOAL = 160;
const MAX_PEOPLE = 8;

export default function App() {
  const [contributions, setContributions] = useState([]);
  const [amount, setAmount] = useState("");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    loadData();
    onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const loadData = async () => {
    const q = query(collection(db, "contributions"), orderBy("createdAt", "asc"));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map((doc) => doc.data());
    setContributions(data);
  };

  const total = contributions.reduce((sum, c) => sum + c.amount, 0);
  const remaining = GOAL - total;

  const handleSubmit = async () => {
    const num = parseInt(amount);
    if (!num || num <= 0) return;

    await addDoc(collection(db, "contributions"), {
      amount: num,
      createdAt: new Date(),
    });

    setAmount("");
    loadData();
  };

  const login = async () => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <div style={{minHeight:"100vh", display:"flex", justifyContent:"center", alignItems:"center", background:"#f5f5f5"}}>
      <div style={{background:"white", padding:30, borderRadius:20, width:"100%", maxWidth:400}}>
        <h2 style={{textAlign:"center"}}>Contribution Goal</h2>

        <p style={{textAlign:"center"}}>Goal: ${GOAL}</p>
        <p style={{textAlign:"center", color:"green"}}>Collected: ${total}</p>
        <p style={{textAlign:"center", color:"red"}}>Remaining: {remaining > 0 ? remaining : 0}</p>

        {remaining > 0 && contributions.length < MAX_PEOPLE ? (
          <>
            <input value={amount} onChange={(e)=>setAmount(e.target.value)} placeholder="Enter amount" style={{width:"100%", padding:10, marginBottom:10}} />
            <button onClick={handleSubmit} style={{width:"100%", padding:10}}>Contribute</button>
          </>
        ) : (
          <p style={{textAlign:"center"}}>Goal reached 🎉</p>
        )}

        <hr style={{margin:"20px 0"}}/>

        {!user ? (
          <>
            <input placeholder="Admin email" value={email} onChange={(e)=>setEmail(e.target.value)} style={{width:"100%", padding:8, marginBottom:5}} />
            <input placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} style={{width:"100%", padding:8, marginBottom:5}} />
            <button onClick={login} style={{width:"100%", padding:10}}>Admin Login</button>
          </>
        ) : (
          <>
            <button onClick={logout} style={{width:"100%", padding:10}}>Logout</button>
            {isAdmin && (
              <div style={{marginTop:10}}>
                <h4>Admin Panel</h4>
                {contributions.map((c,i)=>(
                  <div key={i}>${c.amount} - {c.createdAt?.seconds ? new Date(c.createdAt.seconds*1000).toLocaleString() : ""}</div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
