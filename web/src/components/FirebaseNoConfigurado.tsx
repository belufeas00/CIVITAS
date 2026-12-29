export function FirebaseNoConfigurado() {
  return (
    <div className="tarjeta tarjeta--angosta">
      <h1>Falta configurar Firebase</h1>
      <p>
        Para poder registrarte o iniciar sesión, primero hay que cargar las credenciales del proyecto de Firebase en{" "}
        <code>web/.env</code> (variables <code>VITE_FIREBASE_*</code>). Mientras tanto podés seguir navegando
        elecciones, candidatos y el comparador sin necesidad de iniciar sesión.
      </p>
    </div>
  );
}
