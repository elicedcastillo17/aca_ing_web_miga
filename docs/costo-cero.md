# Análisis de costo cero (AWS)

> Las condiciones del plan gratuito se tomaron de las páginas oficiales de AWS el día de la consulta. Los datos del despliegue se leyeron de la consola de la cuenta del equipo.

**Fecha de consulta:** 28/12/2026 (condiciones del plan) y 29/12/2026 (datos de la cuenta y de la IP pública)

**Fuentes oficiales:**
- AWS Free Tier: https://aws.amazon.com/free/
- Preguntas frecuentes del Free Tier: https://aws.amazon.com/free/free-tier-faqs/
- Uso del Free Tier en Amazon EC2: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html
- Direcciones IP elásticas: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/elastic-ip-addresses-eip.html
- Cargo por direcciones IPv4 públicas: https://aws.amazon.com/blogs/aws/new-aws-public-ipv4-address-charge-public-ip-insights/
- Precios de Amazon EC2 bajo demanda (apartado de transferencia de datos): https://aws.amazon.com/ec2/pricing/on-demand/

## 1. Servicio elegido y modelo de nube

- **Servicio:** Amazon EC2. Una sola instancia ejecuta con Docker el sitio web (React servido con nginx), la API (Node.js + Express) y PostgreSQL 16.
- **Modelo:** IaaS (infraestructura como servicio). Si la base de datos estuviera en Amazon RDS, ese componente sería DBaaS.
- **Región:** us-east-2 (Ohio). El plan del equipo indicaba us-east-1, pero la cuenta solo tiene habilitada Ohio.

## 2. Por qué no genera cobro

Según las páginas oficiales consultadas:

- Una cuenta nueva recibe 100 USD en créditos al registrarse y puede ganar hasta 100 USD más explorando servicios (hasta 200 USD en total).
- El plan gratuito (Free plan) dura 6 meses desde la creación de la cuenta o hasta que se acaben los créditos, lo que ocurra primero.
- En el plan gratuito no se cobra a menos que la cuenta se cambie al plan de pago.

Es decir: el uso de EC2 **no es gratis por horas**, sino que se descuenta de los créditos. Mientras la cuenta esté en el plan gratuito y queden créditos, no hay cobro a la tarjeta.

Datos de la cuenta del equipo, leídos en la página de inicio de la consola (cuadro «Costo y uso») el 28/12/2026:

- **Tipo de plan:** plan gratuito. La consola indica que los créditos cubren los costos y que el acceso termina cuando se agoten los créditos o finalice el período gratuito.
- **Créditos restantes:** 120,00 USD.
- **Vencimiento:** 17/06/2027 (172 días restantes en la fecha de consulta).
- **Consumo del mes:** 0,00 USD. Tras las primeras horas con la instancia encendida, el saldo de créditos pasó a 119,999095 USD.

## 3. Límites que aplican a nuestro despliegue

| Recurso | Lo que usamos | Lo que indica AWS |
|---|---|---|
| Cómputo | 1 instancia `t3.micro` (`panaderia-api`) | `t3.micro` figura entre los tipos marcados como elegibles para Free Tier |
| Almacenamiento | 1 disco EBS de 20 GiB tipo `gp3` | `gp3` figura entre los tipos de volumen elegibles para Free Tier |
| Imagen | Ubuntu Server 24.04 LTS | Deben usarse imágenes marcadas como elegibles |
| Red | 1 dirección IP elástica (IPv4 pública fija); tráfico de pruebas y demostración | AWS cobra por todas las direcciones IPv4 públicas, estén en uso o no: 0,005 USD por hora según el anuncio oficial. Se descuenta de los créditos. Transferencia de salida a internet: los primeros 100 GB al mes son gratis, sumando todos los servicios y regiones; el tráfico de pruebas del proyecto queda muy por debajo. |
| Duración | Instancia actual encendida desde el 29/12/2026 | 6 meses desde la creación de la cuenta o hasta agotar créditos |

El consumo exacto en dólares no se calculó aquí. Se consulta en la consola, en Administración de facturación y costos.

## 4. Qué pasa cuando se acaban los créditos o el plazo

Según las fuentes: la cuenta en plan gratuito se cierra sola a los 6 meses de creada o cuando se acaban los créditos, lo que ocurra primero. No hay cobro salvo que el titular la convierta al plan de pago. Los créditos vencen a los 6 meses de creada la cuenta.

## 5. Medidas para no pagar

- **Presupuesto:** existe el presupuesto `aca_ing_web_zero_spend` con límite de 1,00 USD. El 28/12/2026 marcaba 0,00 USD consumidos (captura `docs/aws/03-budgets.png`).
- **Pendiente:** la consola avisa que los correos de alerta del presupuesto requieren verificación. Hasta verificarlos, las alertas pueden no llegar.
- **Solo lo necesario:** una instancia `t3.micro`, un disco `gp3`, un grupo de seguridad y una IP elástica. No se crearon RDS, S3 ni balanceadores.
- **IP elástica:** se reservó para que la dirección no cambie al apagar y encender la instancia. Se cobra aunque la instancia esté detenida, así que hay que liberarla al final.
- **Protección contra eliminación:** la instancia tiene activada la protección de terminación, para evitar borrarla por error. Hay que desactivarla antes de eliminarla.
- **Superficie mínima:** el grupo de seguridad solo abre los puertos 3000 (API) y 5173 (sitio web). Los puertos 22 y 5432 están cerrados; la administración se hace por Systems Manager.
- **Apagado:** después de la calificación se desactiva la protección de terminación, se termina la instancia (EC2 > Instancias > Estado de la instancia > Terminar), se libera la IP elástica `panaderia-ip` y se eliminan el grupo de seguridad `panaderia-sg`, el rol `panaderia-ec2-ssm` y el usuario `github-deploy`. No hacerlo antes de que el docente califique.
