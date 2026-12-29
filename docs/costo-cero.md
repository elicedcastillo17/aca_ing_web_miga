# Análisis de costo cero (AWS)

> Las condiciones del plan gratuito se tomaron de las páginas oficiales de AWS el día de la consulta. Los datos del despliegue se leyeron de la consola de la cuenta del equipo. Lo marcado como **[Por confirmar]** no se pudo verificar y no debe citarse como dato.

**Fecha de consulta:** 28/12/2026

**Fuentes oficiales:**
- AWS Free Tier: https://aws.amazon.com/free/
- Preguntas frecuentes del Free Tier: https://aws.amazon.com/free/free-tier-faqs/
- Uso del Free Tier en Amazon EC2: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html

## 1. Servicio elegido y modelo de nube

- **Servicio:** Amazon EC2. Una sola instancia ejecuta con Docker la API (Node.js + Express) y PostgreSQL 16.
- **Modelo:** IaaS (infraestructura como servicio). Si la base de datos estuviera en Amazon RDS, ese componente sería DBaaS.
- **Región:** us-east-2 (Ohio). El plan del equipo indicaba us-east-1, pero la cuenta solo tiene habilitada Ohio.

## 2. Por qué no genera cobro

Según las páginas oficiales consultadas:

- Una cuenta nueva recibe 100 USD en créditos al registrarse y puede ganar hasta 100 USD más explorando servicios (hasta 200 USD en total).
- El plan gratuito (Free plan) dura 6 meses desde la creación de la cuenta o hasta que se acaben los créditos, lo que ocurra primero.
- En el plan gratuito no se cobra a menos que la cuenta se cambie al plan de pago.

Es decir: el uso de EC2 **no es gratis por horas**, sino que se descuenta de los créditos. Mientras la cuenta esté en el plan gratuito y queden créditos, no hay cobro a la tarjeta.

- **Tipo de plan de la cuenta del equipo:** [Por confirmar con Cristian, titular de la cuenta]
- **Créditos disponibles y fecha de vencimiento:** [Por confirmar con Cristian]

La facturación y los créditos solo son visibles para el propietario del proyecto en AWS. Con el usuario de despliegue se comprobó el 28/12/2026 que esa sección no muestra datos, así que estos dos valores los debe leer y completar el titular.

## 3. Límites que aplican a nuestro despliegue

| Recurso | Lo que usamos | Lo que indica AWS |
|---|---|---|
| Cómputo | 1 instancia `t3.micro` (`panaderia-api`) | `t3.micro` figura entre los tipos marcados como elegibles para Free Tier |
| Almacenamiento | 1 disco EBS de 20 GiB tipo `gp3` | `gp3` figura entre los tipos de volumen elegibles para Free Tier |
| Imagen | Ubuntu Server 24.04 LTS | Deben usarse imágenes marcadas como elegibles |
| Red | 1 dirección IPv4 pública; tráfico de pruebas y demostración | [Por confirmar: costo de la IPv4 pública y de la transferencia de salida] |
| Duración | Encendida desde el 28/12/2026 | 6 meses desde la creación de la cuenta o hasta agotar créditos |

El consumo exacto en dólares no se calculó aquí. Se consulta en la consola, en Administración de facturación y costos.

## 4. Qué pasa cuando se acaban los créditos o el plazo

Según las fuentes: la cuenta en plan gratuito se cierra sola a los 6 meses de creada o cuando se acaban los créditos, lo que ocurra primero. No hay cobro salvo que el titular la convierta al plan de pago. Los créditos vencen a los 6 meses de creada la cuenta.

## 5. Medidas para no pagar

- **Presupuesto:** existe el presupuesto `aca_ing_web_zero_spend` con límite de 1,00 USD. El 28/12/2026 marcaba 0,00 USD consumidos (captura `docs/aws/03-budgets.png`).
- **Pendiente:** la consola avisa que los correos de alerta del presupuesto requieren verificación. Hasta verificarlos, las alertas pueden no llegar.
- **Solo recursos elegibles:** una instancia `t3.micro`, un disco `gp3` y un grupo de seguridad. No se crearon RDS, S3 ni balanceadores.
- **Superficie mínima:** el grupo de seguridad solo abre el puerto 3000. Los puertos 22 y 5432 están cerrados; la administración se hace por Systems Manager.
- **Apagado:** después de la calificación se termina la instancia (EC2 > Instancias > Estado de la instancia > Terminar) y se eliminan el grupo de seguridad `panaderia-sg`, el rol `panaderia-ec2-ssm` y el usuario `github-deploy`. No hacerlo antes de que el docente califique.
