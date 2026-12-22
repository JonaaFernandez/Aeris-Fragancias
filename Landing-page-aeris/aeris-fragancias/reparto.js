function calcularRepartoVenta({ precioNum, vendedor, reglaCodigo }) {
  const precio = Number(precioNum) || 0;
  const vend = vendedor === "Constanza y Jona" ? "Constanza y Jona" : "Marcos";

  if (vend === "Constanza y Jona") {
    return {
      vendedor: "Constanza y Jona",
      reglaCodigo: "coni_jona_100",
      reglaTexto: "Stock Jona / Constanza -> 100% Jona/Constanza",
      gananciaMarcosNum: 0,
      recuperaDuenoNum: precio,
      aporteConiJonaNum: precio,
      aporteAdrianNum: 0,
      detalle: "Venta de Constanza y Jona: 100% queda para ustedes (0% Marcos)"
    };
  }

  if (reglaCodigo === "adrian_50_50") {
    const gananciaMarcosNum = Math.round(precio * 0.50);
    const aporteAdrianNum = precio - gananciaMarcosNum;
    return {
      vendedor: "Marcos",
      reglaCodigo: "adrian_50_50",
      reglaTexto: "Stock Adrian -> 50% Ganancia Marcos | 50% Recupera Adrian",
      gananciaMarcosNum,
      recuperaDuenoNum: aporteAdrianNum,
      aporteConiJonaNum: 0,
      aporteAdrianNum,
      detalle: "50% ganancia para Marcos y 50% recupero para Adrian"
    };
  }

  const gananciaMarcosNum = Math.round(precio * 0.30);
  const costo = Math.round(precio * 0.50);
  const ganJona = Math.round(precio * 0.20);
  const aporteConiJonaNum = costo + ganJona;

  return {
    vendedor: "Marcos",
    reglaCodigo: "jona_20_30",
    reglaTexto: "Stock Jona / Constanza -> 30% Marcos | 70% Jona/Constanza (50% costo + 20% gan.)",
    gananciaMarcosNum,
    recuperaDuenoNum: aporteConiJonaNum,
    aporteConiJonaNum,
    aporteAdrianNum: 0,
    detalle: `Desglose Jona/Constanza: ${formatearMonedaArs(costo)} (50% costo) + ${formatearMonedaArs(ganJona)} (20% ganancia)`
  };
}
