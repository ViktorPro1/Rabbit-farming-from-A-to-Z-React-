// Дозволяє TypeScript імпортувати html-шаблони як текст.
declare module '*.html' {
    const content: string;
    export default content;
}
