// Версия приложения задаётся режимом сборки (vite --mode instructor | methodologist).
// import.meta.env.MODE подставляется сборщиком как строка, поэтому ветки по этой
// константе удаляются из сборки. В разработке и веб-предпросмотре — версия методолога.
export const IS_METHODOLOGIST = import.meta.env.MODE !== "instructor";
