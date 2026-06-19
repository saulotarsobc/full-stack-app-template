import { execSync } from 'child_process';
import { resolve } from 'path';
import { keyInSelect, question } from 'readline-sync';
import { execute } from './execute';

const migrate = async () => {
  try {
    const options = [
      'CREATE - Criar um novo arquivo de migrate',
      'UP - Atualizar o banco de dados com os novos migrates',
      'DOWN - Voltar uma versao do banco de dados',
    ];
    const index = keyInSelect(
      options,
      'Qual acao de migrate voce quer executar?',
    );

    switch (index) {
      case 0:
        const answer = question(
          `Qual o nome do migrate? \x1b[90m (Migration) \x1b[0m`,
          {
            defaultInput: 'Migration',
          },
        );

        if (answer) {
          const result = execSync(
            `npm run typeorm migration:create -- typeorm/migration/${answer}`,
          );

          const parts = Buffer.from(result).toString('utf8').split(' ');

          console.log(parts[6]);
          break;
        }
        break;
      case 1:
        console.log(
          await execute(
            `npx typeorm-ts-node-commonjs migration:run -d typeorm-datasource.ts`,
            {
              cwd: resolve(`${__dirname}`, '../'),
            },
          ),
        );

        console.log(
          await execute(`npx prisma db pull`, {
            cwd: resolve(`${__dirname}`, '../'),
          }),
        );
        console.log(
          await execute(`npx prisma generate`, {
            cwd: resolve(`${__dirname}`, '../'),
          }),
        );

        break;
      case 2:
        console.log(
          await execute(
            `npx typeorm-ts-node-commonjs migration:revert -d typeorm-datasource.ts`,
            {
              cwd: resolve(`${__dirname}`, '../'),
            },
          ),
        );

        console.log(
          await execute(`npx prisma db pull`, {
            cwd: resolve(`${__dirname}`, '../'),
          }),
        );
        console.log(
          await execute(`npx prisma generate`, {
            cwd: resolve(`${__dirname}`, '../'),
          }),
        );
        break;
    }
  } catch (error) {
    console.error(error);
  }
};

migrate();
