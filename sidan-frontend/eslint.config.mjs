import { FlatCompat } from '@eslint/eslintrc';
import { fileURLToPath } from 'node:url';
const compat=new FlatCompat({baseDirectory:fileURLToPath(new URL('.',import.meta.url))});
export default [...compat.extends('next/core-web-vitals','next/typescript'),{ignores:['.next/**','dist/**','node_modules/**','src/**/*.jsx','src/**/*.js']},{rules:{'@next/next/no-img-element':'off'}}];
