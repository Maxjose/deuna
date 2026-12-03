import Image from "next/image";
import Link from "next/link";
import { APK_URL } from "@/lib/app-update";
import styles from "./landing.module.css";

const playStoreUrl = process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim();

export default function Home() {
  return (
    <div className={styles.landing}>
      <header className={styles.header}>
        <span className={styles.wordmark}>De<span>1</span>na</span>
        <Link className={styles.login} href="/login">Iniciar sesión</Link>
      </header>

      <main className={styles.hero}>
        <Image className={styles.icon} src="/icons/icon-192.png" width={88} height={88} alt="" />
        <p className={styles.location}>Mara, Zulia</p>
        <h1>Tu viaje en moto,<br /> <span>a un toque.</span></h1>
        <p className={styles.description}>
          Elige tu destino, consulta la tarifa y sigue la llegada de tu motorizado desde De1na.
        </p>

        <div className={styles.install}>
          <a
            className={styles.play}
            href={playStoreUrl || "https://play.google.com/store/search?q=De1na&c=apps"}
          >
            {playStoreUrl ? "Descargar en Google Play" : "Buscar en Google Play"}
          </a>
          <details className={styles.ios}>
            <summary>Instalar app web en iPhone</summary>
            <p>
              De1na está disponible en iOS como app web. Abre esta página en Safari,
              toca Compartir y elige «Agregar a Inicio». Si aparece «Abrir como app web»,
              actívalo antes de agregarla.
            </p>
          </details>
          {!playStoreUrl && (
            <a className={styles.beta} href={APK_URL}>Descargar beta para Android</a>
          )}
        </div>
      </main>
    </div>
  );
}
