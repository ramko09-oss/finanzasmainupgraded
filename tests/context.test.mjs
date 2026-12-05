import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from '../sidan-frontend/node_modules/vite/dist/node/index.js';
import React from '../sidan-frontend/node_modules/react/index.js';
import { renderToString } from '../sidan-frontend/node_modules/react-dom/server.node.js';
test('Los hooks Context explican la ausencia de Provider',async()=>{
  const vite=await createServer({root:fileURLToPath(new URL('../sidan-frontend',import.meta.url)),server:{middlewareMode:true},logLevel:'error'});
  try{
    for(const [file,hook,message] of [['NotificationContext','useNotifications','NotificationProvider'],['ThemeContext','useThemeContext','ThemeProvider']]){
      const module=await vite.ssrLoadModule(`/src/context/${file}.tsx`);
      function Consumer(){module[hook]();return null;}
      assert.throws(()=>renderToString(React.createElement(Consumer)),new RegExp(message));
    }
  }finally{await vite.close();}
});
