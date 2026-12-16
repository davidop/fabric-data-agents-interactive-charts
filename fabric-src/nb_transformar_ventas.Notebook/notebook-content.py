# Fabric notebook source

# METADATA ********************

# META {
# META   "kernel_info": {
# META     "name": "synapse_pyspark"
# META   },
# META   "dependencies": {
# META     "lakehouse": {
# META       "default_lakehouse": "b52426c5-3543-4771-81a4-a27d13df6ba1",
# META       "default_lakehouse_name": "lh_ventas",
# META       "default_lakehouse_workspace_id": "00000000-0000-0000-0000-000000000000"
# META     }
# META   }
# META }

# MARKDOWN ********************

# # Ventas de Contoso Retail: de CSV a modelo en estrella
#
# Implementa RF-02 de `specs/001-graficos-conversacionales/spec.md`. Los datos son sintéticos.

# CELL ********************

from pyspark.sql import functions as F

SOURCE_PATH = "Files/raw/sales.csv"

# Los mismos valores que solution.yml. Un test comprueba que coinciden.
PRODUCTOS = [
    (1, "Portátil", 620.0),
    (2, "Monitor", 140.0),
    (3, "Teclado", 28.0),
    (4, "Ratón", 14.0),
    (5, "Auriculares", 45.0),
]
REGIONES = [(1, "Madrid"), (2, "Cataluña"), (3, "Andalucía"), (4, "País Vasco")]

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

schema = "IdVenta INT, Fecha DATE, Region STRING, Producto STRING, Cantidad INT, PrecioUnitario DOUBLE"
ventas = spark.read.option("header", True).schema(schema).csv(SOURCE_PATH)

dim_producto = spark.createDataFrame(PRODUCTOS, "IdProducto INT, Producto STRING, CosteUnitario DOUBLE")
dim_region = spark.createDataFrame(REGIONES, "IdRegion INT, Region STRING")

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

# Un producto sin coste dejaría el margen a nulo sin avisar. Mejor parar aquí.
filas_origen = ventas.count()
assert filas_origen > 0, f"RF-02: {SOURCE_PATH} no contiene ventas"

sin_coste = [r["Producto"] for r in ventas.join(dim_producto, "Producto", "left_anti").select("Producto").distinct().collect()]
assert not sin_coste, f"RF-02: productos sin coste conocido: {sin_coste}"

sin_region = [r["Region"] for r in ventas.join(dim_region, "Region", "left_anti").select("Region").distinct().collect()]
assert not sin_region, f"RF-02: regiones desconocidas: {sin_region}"

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

fact_ventas = (
    ventas.join(dim_producto, "Producto")
    .join(dim_region, "Region")
    .select(
        "IdVenta",
        F.date_format("Fecha", "yyyyMMdd").cast("int").alias("IdFecha"),
        "IdProducto",
        "IdRegion",
        "Cantidad",
        "PrecioUnitario",
        F.round(F.col("Cantidad") * F.col("PrecioUnitario"), 2).alias("Ingresos"),
        F.round(F.col("Cantidad") * F.col("CosteUnitario"), 2).alias("Coste"),
    )
    .withColumn("Margen", F.round(F.col("Ingresos") - F.col("Coste"), 2))
)

# Calendario completo, también los días sin ventas.
dim_fecha = ventas.select(
    F.explode(F.sequence(F.trunc(F.min("Fecha"), "year"), F.last_day(F.max("Fecha")))).alias("Fecha")
).select(
    F.date_format("Fecha", "yyyyMMdd").cast("int").alias("IdFecha"),
    "Fecha",
    F.year("Fecha").alias("Anio"),
    F.concat(F.year("Fecha"), F.lit("-T"), F.quarter("Fecha")).alias("Trimestre"),
    F.date_format("Fecha", "yyyy-MM").alias("Mes"),
)

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }

# CELL ********************

filas_fact = fact_ventas.count()
assert filas_fact == filas_origen, f"RF-02: {filas_fact} filas en fact_ventas y {filas_origen} en el CSV"

for nombre, tabla in {
    "fact_ventas": fact_ventas,
    "dim_fecha": dim_fecha,
    "dim_producto": dim_producto,
    "dim_region": dim_region,
}.items():
    tabla.write.mode("overwrite").option("overwriteSchema", "true").saveAsTable(f"dbo.{nombre}")
    print(f"dbo.{nombre}: {spark.table(f'dbo.{nombre}').count()} filas")

# METADATA ********************

# META {
# META   "language": "python",
# META   "language_group": "synapse_pyspark"
# META }
