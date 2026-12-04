import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos y condiciones · De1na",
  description: "Condiciones de uso de De1na para pasajeros y conductores en Mara, Zulia.",
};

const UPDATED = "4 de diciembre de 2026";

export default function Terms() {
  return (
    <main className="legal-page">
      <header><Link href="/" className="legal-brand">De<span>1</span>na</Link></header>
      <article>
        <h1>Términos y condiciones</h1>
        <p className="muted">Última actualización: {UPDATED}</p>
        <p>Estas condiciones regulan el uso de De1na por pasajeros y conductores. La <Link href="/privacidad">Política de privacidad</Link> explica el tratamiento de los datos personales relacionados con el servicio.</p>

        <h2>1. Objeto y naturaleza del servicio</h2>
        <p>De1na, disponible en <strong>de1na.app</strong> y en la aplicación para Android, presta un servicio tecnológico de intermediación para viajes en moto y carro en el municipio Mara, estado Zulia, República Bolivariana de Venezuela. La plataforma permite consultar cotizaciones, publicar y aceptar solicitudes de viaje, coordinar la recogida y gestionar el estado y, según la modalidad, el pago del viaje.</p>
        <p>El conductor independiente acepta la solicitud y se compromete directamente con el pasajero a efectuar el traslado. De1na interviene como intermediaria tecnológica y queda fuera del contrato de transporte entre ambas partes. La plataforma carece de flota propia u operada y su actividad se limita a la intermediación, sin prestar el traslado como empresa de transporte público o privado. La disponibilidad de vehículos y modalidades depende de la zona, el horario y los conductores conectados.</p>

        <h2>2. Aceptación electrónica y capacidad</h2>
        <p>Para crear una cuenta se debe marcar la casilla de aceptación de estos términos y de la Política de privacidad. La creación de la cuenta tras marcar la casilla expresa el consentimiento. El uso posterior queda sujeto a la versión comunicada y aplicable, con aceptación expresa adicional cuando la ley o la naturaleza de un cambio la requieran. Los artículos 4 y 15 del Decreto con Fuerza de Ley sobre Mensajes de Datos y Firmas Electrónicas, Decreto N.º 1.204, reconocen la eficacia probatoria de los mensajes de datos y permiten acordar la oferta y la aceptación por esa vía. Su atribución y valor en cada caso se determinan con arreglo a la ley. <a href="https://venezuela.justia.com/federales/decretos/decreto-n-1-204/gdoc/">Consultar el Decreto N.º 1.204</a>.</p>
        <p>La apertura de cuentas y la conducción a través de De1na están reservadas a personas de 18 años o más con capacidad legal. Una persona menor de edad solo puede viajar con autorización y bajo la responsabilidad y supervisión directa de su representante legal, siempre que el traslado sea permitido por la normativa y respete el interés superior del menor. El adulto responsable debe solicitar el viaje desde su cuenta y asegurarse de que el vehículo, la capacidad y el equipo de seguridad sean adecuados. <a href="https://tugacetaoficial.com/leyes/ley-organica-para-la-proteccion-de-ninos-ninas-y-adolescentes-lopnna-2015-gaceta-6185-2015/">Consultar la LOPNNA</a>.</p>

        <h2>3. Relación con los conductores</h2>
        <p>En la modalidad ofrecida por De1na, cada conductor actúa por cuenta propia, asume los gastos de su actividad y decide cuándo conectarse y qué solicitudes aceptar. El acceso a la plataforma, por sí solo, no constituye un contrato de trabajo ni confiere mandato para actuar en nombre de De1na. La calificación jurídica de cualquier relación se determina por los hechos y la legislación aplicable, incluida la presunción del artículo 53 de la Ley Orgánica del Trabajo, los Trabajadores y las Trabajadoras y, en lo pertinente, el Código de Comercio. <a href="https://www.incret.gob.ve/public/documentos/LEY_ORGANICA_DEL_TRABAJO_LOS_TRABAJADORES_Y_LAS_TRABAJADORAS.pdf">Consultar la LOTTT</a> y <a href="https://www.wipo.int/wipolex/es/legislation/details/4008">el Código de Comercio</a>.</p>

        <h2>4. Documentación y obligaciones del conductor</h2>
        <ul>
          <li><strong>Habilitación.</strong> Mantener vigentes y portar la licencia de la categoría correspondiente, el certificado médico o carta médica, el carnet de circulación y los demás permisos y documentos exigibles a su vehículo y actividad. De1na solicita los trimestres municipales para la revisión documental y el conductor debe cumplir las obligaciones municipales que le sean aplicables.</li>
          <li><strong>Seguros.</strong> Mantener vigente el seguro de responsabilidad civil de vehículos (RCV), obligatorio para vehículos a motor, incluidas las motocicletas, conforme al artículo 58 de la Ley de Transporte Terrestre. El propietario debe contratar además el seguro de accidentes personales para las personas transportadas y su equipaje cuando sea exigible por la modalidad de transporte. El conductor debe verificar que su cobertura corresponda al uso real del vehículo. <a href="https://www.tradex.com.ve/wp-content/uploads/2019/06/Ley-de-Transporte-Terrestre-2008.pdf#page=10">Consultar el artículo 58</a>.</li>
          <li><strong>Vehículo y seguridad.</strong> Usar el vehículo registrado y autorizado para el viaje y mantenerlo en condiciones mecánicas seguras. Respetar la señalización, los límites de velocidad y de ocupantes, y las reglas de parada y circulación. En moto, conductor y pasajero deben utilizar cascos adecuados y abrochados. En carro, cada ocupante debe usar el cinturón y, cuando corresponda, el sistema de retención infantil exigible.</li>
          <li><strong>Prestación del traslado.</strong> Confirmar la recogida en un lugar seguro, conducir con atención, evitar manipular el teléfono durante la marcha, abstenerse de conducir bajo efectos de alcohol o drogas e informar de cualquier circunstancia que impida un traslado seguro.</li>
        </ul>

        <h2>5. Responsabilidad por el traslado y alcance de la intermediación</h2>
        <p><strong>Conducción y ruta.</strong> La ejecución del viaje, la conducción, la ruta final, las maniobras, la seguridad operativa y el estado del vehículo corresponden al conductor que presta el traslado. El propietario y la aseguradora pueden responder solidariamente en los supuestos y con el alcance previsto en el artículo 192 de la Ley de Transporte Terrestre. También son aplicables, según el caso, las reglas de responsabilidad civil por hecho ilícito y por guarda de cosas previstas en los artículos 1.185 y 1.193 del Código Civil. <a href="https://iajuriss.com/biblioteca/ley/transporte_2008">Consultar la Ley de Transporte Terrestre</a> y <a href="https://www.wipo.int/wipolex/es/legislation/details/3997">el Código Civil</a>.</p>
        <p><strong>Accidentes, daños e incidencias.</strong> En la medida permitida por la ley, De1na no asume responsabilidad por hechos exclusivamente atribuibles al conductor, al propietario, al pasajero o a terceros, ni por caso fortuito o fuerza mayor. Esto puede incluir colisiones, caídas, lesiones, fallecimientos, daños a bienes, infracciones, retrasos, cancelaciones y pérdida, extravío o daño de objetos personales. Cada persona conserva los derechos y acciones que la ley le reconoce. De1na responde por sus propios actos u omisiones cuando la ley así lo establezca. Las responsabilidades penales o administrativas las determinan las autoridades competentes conforme a la ley.</p>
        <p><strong>Alcance de la revisión documental.</strong> De1na realiza una revisión manual de los documentos recibidos antes de habilitar al conductor. Es un control administrativo de buena fe basado en la información aportada. Su alcance se limita a la revisión documental. La inspección mecánica, la certificación oficial de idoneidad y la cobertura de seguro corresponden a quienes están facultados para emitirlas o prestarlas. La revisión por sí sola no altera el reparto legal de responsabilidades.</p>
        <p><strong>Reclamaciones y seguros.</strong> El conductor debe informar oportunamente a su aseguradora y colaborar con el pasajero, la autoridad y las demás personas afectadas. Cuando proceda, atiende las reclamaciones por su actuación o por el estado del vehículo y responde con su patrimonio por las cantidades a su cargo que no queden cubiertas. La aseguradora responde según la póliza, sus límites y la normativa aplicable. Ante una emergencia, se debe buscar primero asistencia de las autoridades y los servicios de emergencia. El canal de soporte de De1na permite reportar lo sucedido y facilitar la gestión de la incidencia.</p>

        <h2>6. Obligaciones del pasajero y normas de conducta</h2>
        <ul>
          <li>Usar información veraz, mantener el acceso a la cuenta bajo su control, indicar un punto de encuentro seguro y estar allí a la hora acordada.</li>
          <li>Comprobar que el conductor y el vehículo correspondan al viaje. Usar casco en moto y cinturón en carro. Abstenerse de iniciar el viaje si faltan elementos de seguridad.</li>
          <li>Tratar con respeto a conductores y pasajeros. Está prohibido usar el servicio para transportar armas, sustancias ilícitas, mercancías ilegales o cargas peligrosas, o para acosar, discriminar, amenazar o defraudar.</li>
          <li>Usar las valoraciones mutuas y el canal de soporte de buena fe, con información relacionada con el viaje y sin divulgar datos personales innecesarios.</li>
        </ul>
        <p>De1na podrá limitar, suspender o cancelar cuentas en caso de fraude, uso indebido, incumplimiento o riesgo para la seguridad. La persona afectada puede pedir una revisión por el canal de soporte, sin perjuicio de las medidas inmediatas de seguridad que correspondan.</p>

        <h2>7. Cotización, pagos, cancelaciones, saldo y planes</h2>
        <ul>
          <li><strong>Cotización.</strong> Antes de confirmar, la app muestra una cotización en dólares estadounidenses calculada a partir de la ruta de referencia, la modalidad y la tarifa aplicable. Las estimaciones de distancia, tiempo y recorrido pueden variar. Si el precio vence o se cambian los puntos del viaje antes de solicitarlo, debe consultarse y confirmarse una nueva cotización.</li>
          <li><strong>Pago.</strong> Según el viaje y la configuración vigente, pueden ofrecerse efectivo, pago móvil con verificación, Binance Pay o saldo De1na. La pantalla de pago indica el medio disponible, el importe y, cuando corresponda, los datos del destinatario. El usuario es responsable de verificar los datos y suministrar referencias auténticas. Conviene conservar el comprobante y consultar con soporte antes de repetir un pago cuya confirmación esté pendiente.</li>
          <li><strong>Saldo.</strong> Cuando se habilite, el saldo De1na puede aplicarse al pago de viajes según lo indicado en la app. Los débitos, créditos y devoluciones que procedan se reflejan en sus movimientos. Las incidencias y discrepancias pueden reclamarse por el canal de soporte.</li>
          <li><strong>Cancelaciones.</strong> Pasajero y conductor deben registrar la cancelación y el motivo cuando se solicite. Se aplicarán los límites y procedimientos mostrados en la plataforma. Los límites pueden afectar temporalmente la disponibilidad de nuevas solicitudes o aceptaciones, sin impedir que se reporte un riesgo o se reclame un cargo.</li>
          <li><strong>Planes y promociones.</strong> La app puede ofrecer comisiones, suscripciones o promociones temporales para conductores, como una modalidad de lanzamiento gratis. La pantalla del plan muestra las condiciones disponibles. De1na avisará previamente en la app los cambios aplicables a estos planes y promociones.</li>
        </ul>

        <h2>8. Mapas, rutas y disponibilidad tecnológica</h2>
        <p>De1na utiliza información de servicios externos como OpenStreetMap, OSRM y Photon. Sus mapas, tiempos, ubicaciones y rutas son referencias que pueden contener errores, quedar desactualizadas o verse afectadas por la precisión del GPS. El conductor debe seguir la señalización, las reglas de tránsito, las restricciones locales y su criterio de seguridad. La conexión a internet, los servicios de terceros y el mantenimiento pueden interrumpir el funcionamiento de la plataforma. La disponibilidad del servicio y la asignación de un conductor se confirman en la app.</p>

        <h2>9. Propiedad intelectual, privacidad y cuenta</h2>
        <p>Los derechos sobre la marca De1na, su identidad visual y los contenidos propios de la plataforma corresponden a sus titulares. Los mapas y demás componentes de terceros se rigen por sus propias licencias. La cuenta permite usar la plataforma para sus fines previstos, con sujeción a estos términos.</p>
        <p>El tratamiento de datos personales se describe en la <Link href="/privacidad">Política de privacidad</Link>. Para ejercer la opción de cierre, consulta <Link href="/eliminar-cuenta">Eliminar mi cuenta</Link>, donde se indican las vías habilitadas y los efectos sobre tus datos.</p>

        <h2>10. Cambios, ley aplicable, jurisdicción y contacto</h2>
        <p>De1na puede actualizar estos términos. La nueva versión indicará la fecha de actualización y se avisará en la plataforma de los cambios materiales antes de su entrada en vigor. Cuando corresponda se solicitará una nueva aceptación.</p>
        <p>Son aplicables las leyes de la República Bolivariana de Venezuela. Los tribunales competentes del estado Zulia conocerán las controversias cuando las reglas de competencia aplicables así lo permitan. Se preservan cualquier fuero obligatorio, las vías administrativas y los derechos irrenunciables. Si alguna disposición resulta inválida o inaplicable, las restantes conservan su efecto en la máxima medida permitida por la ley.</p>
        <p>Para dudas, reportes y reclamaciones puedes usar el apartado de ayuda de la app o escribir a <a href="mailto:soporte@de1na.app">soporte@de1na.app</a>.</p>
      </article>
    </main>
  );
}
