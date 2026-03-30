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

const ADMIN_EMAIL = "veniamin.palamarchuk66@gmail.com";
const GOAL = 110;
const MAX_PEOPLE = 8;

export default function App() {
  const [contributions, setContributions] = useState([]);
  const [amount, setAmount] = useState("");
  const [name, setName] = useState(""); // Состояние для имени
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

  const total = contributions.reduce((sum, c) => sum + (c.amount || 0), 0);
  const remaining = GOAL - total;

  const handleSubmit = async () => {
    const num = parseInt(amount);
    // Проверка: имя не пустое, число больше 0
    if (!name.trim() || !num || num <= 0) {
      alert("Пожалуйста, введите ваше имя и корректную сумму.");
      return;
    }

    try {
      await addDoc(collection(db, "contributions"), {
        name: name.trim(), // Сохраняем имя
        amount: num,
        createdAt: new Date(),
      });

      setAmount("");
      setName(""); // Очищаем имя после отправки
      loadData();
    } catch (error) {
      console.error("Error adding document: ", error);
    }
  };

  const login = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert("Ошибка входа: " + error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <div style={{minHeight:"100vh", display:"flex", justifyContent:"center", alignItems:"center", background:"#f5f5f5", fontFamily: "sans-serif", padding: 20}}>
      <div style={{background:"white", padding:30, borderRadius:20, width:"100%", maxWidth:400, boxShadow: "0 4px 15px rgba(0,0,0,0.1)"}}>
        <h2 style={{textAlign:"center", marginBottom: 20}}>Contribution Goal</h2>

        <div style={{textAlign:"center", marginBottom: 20}}>
          <p style={{margin: "5px 0"}}>Goal: <b>${GOAL}</b></p>
          <p style={{margin: "5px 0", color:"green"}}>Collected: <b>${total}</b></p>
          <p style={{margin: "5px 0", color:"red"}}>Remaining: <b>{remaining > 0 ? remaining : 0}</b></p>
        </div>

        {remaining > 0 && contributions.length < MAX_PEOPLE ? (
          <div style={{display: "flex", flexDirection: "column", gap: 10}}>
            <input 
              value={name} 
              onChange={(e)=>setName(e.target.value)} 
              placeholder="Ваше имя" 
              style={{padding:12, borderRadius: 8, border: "1px solid #ddd"}} 
            />
            <input 
              type="number"
              value={amount} 
              onChange={(e)=>setAmount(e.target.value)} 
              placeholder="Сумма взноса ($)" 
              style={{padding:12, borderRadius: 8, border: "1px solid #ddd"}} 
            />
            <button onClick={handleSubmit} style={{padding:12, background: "#0070f3", color: "white", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold"}}>
              Contribute
            </button>
          </div>
        ) : (
          <p style={{textAlign:"center", fontWeight: "bold", color: "#0070f3"}}>Goal reached 🎉</p>
        )}

        <hr style={{margin:"30px 0", border: "0", borderTop: "1px solid #eee"}}/>

        {!user ? (
          <div style={{display: "flex", flexDirection: "column", gap: 10}}>
            <input placeholder="Admin email" value={email} onChange={(e)=>setEmail(e.target.value)} style={{padding:8, borderRadius: 5, border: "1px solid #eee"}} />
            <input placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} style={{padding:8, borderRadius: 5, border: "1px solid #eee"}} />
            <button onClick={login} style={{padding:10, background: "#333", color: "white", border: "none", borderRadius: 5, cursor: "pointer"}}>Admin Login</button>
          </div>
        ) : (
          <div>
            <button onClick={logout} style={{width:"100%", padding:10, background: "#eee", border: "none", borderRadius: 5, cursor: "pointer"}}>Logout</button>
            {isAdmin && (
              <div style={{marginTop:20, background: "#fafafa", padding: 15, borderRadius: 10}}>
                <h4 style={{marginTop: 0}}>Admin Panel</h4>
                <div style={{maxHeight: 200, overflowY: "auto"}}>
                  {contributions.length === 0 ? <p style={{fontSize: 12, color: "#999"}}>Взносов пока нет</p> : 
                    contributions.map((c, i) => (
                      <div key={i} style={{fontSize: 13, padding: "5px 0", borderBottom: "1px solid #eee"}}>
                        <strong>{c.name || "Аноним"}</strong>: ${c.amount} 
                        <div style={{fontSize: 10, color: "#aaa"}}>
                          {c.createdAt?.seconds ? new Date(c.createdAt.seconds*1000).toLocaleString() : "Только что"}
                        </div>
                      </div>
                    ))
                  }
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}