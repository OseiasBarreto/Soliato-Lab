import { spawn } from 'child_process';
import fs from 'fs';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const { cwd, command, port } = await req.json();

    if (!cwd || !command) {
      return Response.json({ error: 'cwd e command são obrigatórios' }, { status: 400 });
    }

    if (!fs.existsSync(cwd)) {
      return Response.json({ error: `Caminho não encontrado: ${cwd}` }, { status: 400 });
    }

    // Só permite comandos de dev conhecidos (evita execução arbitrária).
    const allowed = /^(npm|pnpm|yarn|bun|node|npx)\b/;
    if (!allowed.test(command.trim())) {
      return Response.json({ error: 'Comando não permitido' }, { status: 400 });
    }

    const full = port ? `${command} -- --port ${port}` : command;

    const child = spawn(full, {
      cwd,
      shell: true,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });

    child.unref();

    return Response.json({ ok: true, pid: child.pid, command: full });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
