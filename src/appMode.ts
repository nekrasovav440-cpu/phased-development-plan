// Версия приложения задаётся режимом сборки (vite --mode instructor | methodologist).
// import.meta.env.MODE подставляется сборщиком как строка, поэтому ветки по этой
// константе удаляются из сборки. В разработке и веб-предпросмотре — версия методолога.
export const IS_METHODOLOGIST = import.meta.env.MODE !== "instructor";

// Префикс ключей localStorage: два офлайн-файла, открытые с file:// в одном браузере,
// имеют общий origin и без префикса делили бы сохранённые данные.
export const STORAGE_PREFIX = IS_METHODOLOGIST ? "methodologist_" : "instructor_";
