(() => {
  const profiles = {
    demo01: { nombre: "Persona Demo", documento: "DEMO-2401", correo: "practica01@example.com" },
    demo02: { nombre: "Persona Ensayo", documento: "DEMO-2402", correo: "practica02@example.com" },
    demo03: { nombre: "Persona Muestra", documento: "DEMO-2403", correo: "practica03@example.com" }
  };
  const fields = { nombre: "Nombre", documento: "Documento", correo: "Correo de práctica" };
  const skills = {
    encontrar_y_elegir: "Encontrar y elegir",
    verificacion: "Verificar el ingreso",
    completar_formulario: "Completar un formulario",
    revisar_informacion: "Revisar la información",
    confirmar_y_descargar: "Reconocer y descargar el resultado",
    resolver_errores: "Resolver errores"
  };
  const formHelp = [
    "Revise cada campo con la tarjeta de datos de práctica.",
    "Compare con calma lo escrito en el formulario con el dato de la tarjeta.",
    ["Mire la tarjeta de datos.", "Compare el correo carácter por carácter.", "Revise el campo marcado con el dato de la tarjeta."]
  ];
  const steps = [
    { id: "servicio", skill: "encontrar_y_elegir", kind: "choice", title: "Servicios en línea", prompt: "¿En qué sección puede pedir un certificado?", options: [["horarios","Horarios"],["certificados","Certificados"],["consultas","Consultas"]], expected: "certificados",
      help: ["Piense qué quiere obtener.", "Si buscara un horario, miraría la sección Horarios.", ["Lea los nombres de las secciones.", "Busque la sección que dice Certificados.", "El botón marcado lleva a Certificados."]] },
    { id: "verificacion", skill: "verificacion", kind: "fields", title: "Verificación de ingreso", prompt: "Lea el mensaje de práctica y escriba sus cuatro números. El código se muestra aquí mismo.", fields: ["codigo"],
      help: ["El código está en el mensaje de esta pantalla.", "Si el mensaje mostrara 1234, escribiría 1234.", ["Busque el mensaje de práctica.", "Copie sus cuatro números en orden.", "Escriba los cuatro números en el campo marcado."]] },
    { id: "documento", skill: "encontrar_y_elegir", kind: "choice", title: "Seleccione un certificado", prompt: "Elija el documento que aparece en su objetivo.", options: [["participacion","Certificado de participación"],["asistencia","Certificado de asistencia"],["inscripcion","Certificado de inscripción"]],
      help: ["Compare el objetivo con los nombres de los documentos.", "Si el objetivo dijera inscripción, elegiría el certificado de inscripción.", ["Lea el objetivo de esta pantalla.", "Busque el documento que coincide con el objetivo.", "El documento marcado coincide con su objetivo."]] },
    { id: "formulario", usesChallenge: true, skill: "completar_formulario", kind: "fields", title: "Complete la información", prompt: "Use solamente los datos de la tarjeta de práctica.", fields: Object.keys(fields), help: formHelp },
    { id: "revision", skill: "revisar_informacion", kind: "review", title: "Revise antes de confirmar", prompt: "Compare la información con la tarjeta de práctica. Si quiere volver al formulario, elija Corregir información.", expected: "confirmar",
      help: ["Este es el momento de comprobar los datos.", "Si ve un dato distinto, puede volver al formulario.", ["Lea el resumen.", "Compare el correo, el nombre y el documento.", "Use el botón marcado cuando termine de revisar."]] },
    { id: "resultado", skill: "confirmar_y_descargar", kind: "choice", title: "Reconozca el resultado", prompt: "¿Qué indica que la solicitud de práctica terminó?", options: [["formulario","Está abierto el formulario"],["confirmacion","Hay una confirmación y un número"],["inicio","Aparecen los servicios"]], expected: "confirmacion",
      help: ["Busque un mensaje que indique que la solicitud terminó.", "Un número de solicitud sirve para identificar el resultado.", ["Lea el recuadro del resultado.", "Busque la confirmación y el número.", "La respuesta marcada describe lo que aparece en el recuadro."]] }
  ];
  const levels = [
    { title: "Conocer", profile: "demo01", target: "participacion", code: "4261", description: "Una práctica guiada con indicaciones a la vista." },
    { title: "Practicar", profile: "demo01", target: "participacion", code: "4261", description: "Revise un dato que viene escrito en el formulario.", challenge: "correo_punto" },
    { title: "Aplicar", profile: "demo01", target: "asistencia", code: "4261", description: "Elija un documento distinto con los controles que ya conoce." }
  ];
  const challenges = {
    correo_punto: { field: "correo", label: "Falta un punto en el correo de práctica", corrupt: value => value.replace(".com", "com") },
    correo_digito: { field: "correo", label: "El correo de práctica contiene un número distinto", corrupt: value => value.replace(/\d@/, "9@") }
  };
  const instructions = {
    correo_punto: "Compare el correo escrito con la tarjeta y revise dónde va el punto.",
    correo_digito: "Compare el correo escrito con la tarjeta y revise el número antes de la arroba."
  };
  const fallback = { exercise_id: "repaso_punto", template_id: "correo_v1", skill_id: "completar_formulario", difficulty: 2, profile_id: "demo02", challenge_id: "correo_punto", instruction: instructions.correo_punto, origin: "reviewed_fallback" };
  function setup(level, exercise) {
    if (exercise) return {
      steps: [{ ...steps[3], id: "refuerzo", title: "Repase el correo de práctica", fields: ["correo"], prompt: exercise.instruction }],
      expected: profiles[exercise.profile_id], profile: profiles[exercise.profile_id],
      challenge: challenges[exercise.challenge_id], origin: exercise.origin
    };
    const info = levels[level - 1];
    const profile = profiles[info.profile];
    return {
      steps, profile, target: steps[2].options.find(([id]) => id === info.target)[1],
      expected: { ...profile, codigo: info.code }, selections: { documento: info.target },
      challenge: challenges[info.challenge], origin: "reviewed"
    };
  }
  Paso.mission = { fields, skills, levels, profiles, challenges, instructions, fallback, setup };
})();
