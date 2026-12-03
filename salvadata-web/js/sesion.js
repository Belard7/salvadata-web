// SalvaData – Sesión en la landing
// Si hay una sesión iniciada, oculta "Iniciar sesión" / "Prueba gratis" y muestra el nombre del negocio.
// Si Firebase no carga (sin internet), la landing sigue funcionando normal.

const firebaseConfig = {
  apiKey: 'AIzaSyAz_sWzusuP80JwZqkVsUEldz0GpiDMLso',
  authDomain: 'salvadata-3ca84.firebaseapp.com',
  projectId: 'salvadata-3ca84',
  appId: '1:1039803381678:web:ab0af8360c3c67fa3e7a3f'
};
const B = 'https://www.gstatic.com/firebasejs/10.12.2/';
const KEY = 'sd_nombre'; // solo para evitar el "parpadeo" del botón mientras carga Firebase

const login = document.getElementById('nav-login');
const trial = document.getElementById('nav-trial');
const panel = document.getElementById('nav-panel');
const out = document.getElementById('nav-out');

function show(name) {
  const on = !!name;
  login.style.display = on ? 'none' : '';
  trial.style.display = on ? 'none' : '';
  panel.style.display = on ? '' : 'none';
  out.style.display = on ? '' : 'none';
  if (on) panel.textContent = 'Hola, ' + name;
}

function cached() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function cache(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} }

if (login && trial && panel && out) {
  show(cached()); // pinta rápido con el último nombre conocido

  try {
    const [{ initializeApp }, A, F] = await Promise.all([
      import(B + 'firebase-app.js'),
      import(B + 'firebase-auth.js'),
      import(B + 'firebase-firestore.js')
    ]);
    const app = initializeApp(firebaseConfig);
    const auth = A.getAuth(app);
    const db = F.getFirestore(app);

    out.addEventListener('click', async () => { out.disabled = true; await A.signOut(auth); out.disabled = false; });

    A.onAuthStateChanged(auth, async (u) => {
      if (!u) { cache(null); show(null); return; }
      let name = u.email;
      try {
        const s = await F.getDoc(F.doc(db, 'usuarios', u.uid));
        if (s.exists()) name = s.data().negocio || s.data().nombre || name;
      } catch (e) { console.error(e); }
      cache(name);
      show(name);
    });
  } catch (e) {
    console.error(e);
    show(null); // sin conexión: se muestra el estado normal
  }
}