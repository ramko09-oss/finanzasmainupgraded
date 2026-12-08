/** Almacenamiento SOLO para pruebas; nunca se importa en producción. */
export function createMemoryDb() {
  const users = [], rows = []; let userId = 0, rowId = 0;
  return { users, rows, async execute(sql, args) {
    if (sql.includes('FROM usuarios WHERE LOWER(email)')) return [users.filter(u => u.email === args[0].toLowerCase())];
    if (sql.includes('FROM usuarios WHERE id')) return [users.filter(u => u.id === args[0])];
    if (sql.startsWith('INSERT INTO usuarios')) {
      const id = ++userId; users.push({id,email:args[0],nombre_usuario:args[1],password_hash:args[2]}); return [{insertId:id}];
    }
    if (sql.startsWith('SELECT') && sql.includes('FROM transacciones')) return [rows.filter(r => r.usuario_id === args[0]).sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.id-a.id)];
    if (sql.startsWith('INSERT INTO transacciones')) {
      const id=++rowId; rows.push({id,usuario_id:args[0],tipo:args[1],monto:args[2],descripcion:args[3],fecha:args[4]}); return [{insertId:id}];
    }
    if (sql.startsWith('UPDATE transacciones')) {
      const [tipo, monto, descripcion, fecha, id, owner] = args;
      const row = rows.find(item => item.id === id && item.usuario_id === owner);
      if (row) Object.assign(row, { tipo, monto, descripcion, fecha });
      return [{ affectedRows: row ? 1 : 0 }];
    }
    if (sql.startsWith('DELETE FROM transacciones')) {
      const index=rows.findIndex(r=>r.id===args[0]&&r.usuario_id===args[1]); if(index>=0)rows.splice(index,1);return [{affectedRows:index>=0?1:0}];
    }
    throw new Error('Consulta no prevista en el almacenamiento de prueba');
  }};
}
