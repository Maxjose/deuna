import Image from "next/image";
import Link from "next/link";
import { LegalLinks } from "@/components/legal-links";
import { AppIcon } from "@/components/app-icon";
import { APK_URL } from "@/lib/app-update";
import styles from "./landing.module.css";

const playStoreUrl = "https://play.google.com/store/apps/details?id=com.de1na.app";

function InstallOptions() {
  return <div className={styles.install}>
    <a className={styles.play} href={playStoreUrl}>Descargar en Google Play</a>
    <details className={styles.ios}>
      <summary>Instalar app web en iPhone</summary>
      <p>Abre esta página en Safari, toca Compartir y elige «Agregar a Inicio». Si aparece «Abrir como app web», actívalo antes de agregarla.</p>
    </details>
  </div>;
}

export default function Home() {
  return (
    <div className={styles.landing}>
      <header className={styles.header}>
        <span className={styles.wordmark}>De<span>1</span>na</span>
        <nav aria-label="Secciones de la portada">
          <a href="#caracteristicas">Características</a>
          <a href="#cobertura">Cobertura</a>
          <a href="#descargar">Descargar</a>
        </nav>
        <Link className={styles.login} href="/login">Iniciar sesión</Link>
      </header>
      <main>
        <section className={styles.hero}>
          <div>
            <p className={styles.location}>Mara, Zulia</p>
            <h1>Tu viaje en moto,<br /><span>a un toque.</span></h1>
            <p className={styles.description}>Marca dónde te buscamos y hacia dónde vas. Con De1na puedes ver cuánto cuesta el viaje antes de pedir tu moto.</p>
            <InstallOptions />
          </div>
          <figure className={styles.preview}>
            <Image src="/brand/viaje-en-mara.webp" width={295} height={640} alt="Vista de De1na con una ruta en Nueva Lucha y la tarifa antes de confirmar el viaje" priority />
          </figure>
        </section>
        <section id="caracteristicas" className={styles.features}>
          <h2>Así viajas con De1na</h2>
          <div className={styles.grid}>
            <article><AppIcon name="places" /><h3>Elige el punto de encuentro</h3><p>Busca una dirección o marca en el mapa dónde quieres que te recoja el motorizado.</p></article>
            <article><AppIcon name="map" /><h3>Consulta la ruta y el precio</h3><p>Revisa el recorrido y la tarifa antes de confirmar tu solicitud.</p></article>
            <article><AppIcon name="notifications" /><h3>Sigue la llegada</h3><p>Cuando un motorizado acepte tu viaje, podrás seguir su ubicación mientras se acerca.</p></article>
          </div>
        </section>
        <section id="cobertura" className={styles.coverage}>
          <div><p className={styles.location}>Cobertura</p><h2>Municipio Mara</h2></div>
          <p>De1na opera principalmente en Mara, estado Zulia. En la app puedes ubicar puntos de recogida como Nueva Lucha y consultar la ruta hasta tu destino.</p>
        </section>
        <section id="descargar" className={styles.download}>
          <h2>Lleva De1na en tu teléfono</h2>
          <p>Descárgala en Android o agrégala a tu pantalla de inicio como app web en iPhone.</p>
          <InstallOptions />
          <a className={styles.beta} href={APK_URL}>Descargar beta para Android</a>
        </section>
      </main>
      <footer className={styles.legal}><LegalLinks /></footer>
    </div>
  );
}
