# 🚗 Loja de Carros — Sistema Distribuído em Microsserviços

## 1. Descrição do Sistema
Sistema web distribuído para gerenciamento de uma concessionária de veículos, desenvolvido com arquitetura de microsserviços. A aplicação permite que clientes naveguem pelo catálogo de veículos com filtros, visualizem detalhes e agendem test-drives, enquanto administradores gerenciam o estoque (com upload obrigatório de fotos), registram vendas, consultam resumos contábeis e acompanham logs de auditoria processados de forma assíncrona via mensageria.

---

## 2. Tecnologias Utilizadas

### Backend
- **Java 17** (Azul Zulu JDK 17)
- **Spring Boot 4** (Spring Web MVC, Spring Data JPA)
- **MySQL** (Banco de dados relacional)
- **RabbitMQ** (Mensageria assíncrona com confirmação manual — ACK)
- **JWT (JSON Web Token)** (Autenticação e controle de acesso por perfil)
- **Maven** (Gerenciamento de dependências e build)
- **JUnit 5 & Mockito** (Testes unitários)

### Frontend
- **React 19**
- **Vite 8**
- **React Router DOM 7**
- **Vitest & React Testing Library** (Testes de interface)
- **CSS3** (Layout responsivo com Grid, Flexbox e Media Queries)

### Infraestrutura e Deploy
- **AWS EC2** (Hospedagem em nuvem)
- **Nginx** (Servidor web para o build estático do frontend)

---

## 3. Arquitetura da Aplicação

O sistema é dividido em um frontend SPA (Single Page Application) e **6 microsserviços independentes**, comunicando-se via REST/HTTP e mensageria assíncrona (RabbitMQ):

| Serviço | Porta Padrão | Responsabilidade |
| :--- | :---: | :--- |
| `loja-carro-api` | `8080` | Catálogo de veículos, upload/serviço de imagens (`IMG/`) e envio de logs |
| `loja-carro-usuario-api` | `8081` | Cadastro, login, geração/validação de JWT e envio de logs |
| `loja-carro-adm-api` | `8082` | Consumidor da fila `fila_logs` (RabbitMQ), gravação no MySQL e consulta de auditoria |
| `loja-carro-contabilidade-api` | `8083` | Geração de resumo contábil e indicadores financeiros |
| `loja-carro-testdrive-api` | `8084` | Agendamento, validação de horários de test-drive e envio de logs |
| `loja-carro-vendas-api` | `8085` | Registro de vendas de veículos |

### Fluxo de Auditoria (Mensageria Assíncrona)
Os microsserviços principais não gravam logs diretamente no banco de dados. Toda ação auditável é publicada em formato JSON na fila `fila_logs` do RabbitMQ e consumida exclusivamente pelo serviço `loja-carro-adm-api`:

```text
[Frontend React]
       │ (HTTP / REST + JWT)
       ▼
[Microsserviços Produtores: Carro | Usuário | TestDrive]
       │ (Publica evento JSON)
       ▼
[RabbitMQ -> fila_logs]
       │ (Consome com ACK manual)
       ▼
[Serviço de Log: loja-carro-adm-api]
       │ (Persiste LogAuditoria)
       ▼
[MySQL]

## 4. Instruções para Executar o Backend

### Pré-requisitos
- **Java 17** instalado e configurado no `PATH`
- **Maven 3.8+** (ou uso do wrapper `./mvnw`)
- **MySQL** em execução
- **RabbitMQ** em execução

### Passos (executar em cada um dos 6 microsserviços)
1. Acesse o diretório do microsserviço desejado:
   ```bash
   cd loja-carro-api

Compile e execute em modo de desenvolvimento:

mvn spring-boot:run

2. Ou gere o arquivo .jar para produção (AWS EC2):

mvn clean package -DskipTests
java -jar target/*.jar

5. Instruções para Executar o Frontend

Pré-requisitos
Node.js 20.12+ ou 22 LTS (obrigatório devido ao Vite 8)

npm

Passos
Acesse o diretório do frontend:

Bash

cd lojaCarrov3-FrontEnd

Instale as dependências:

Bash
npm install

3. Execute em ambiente de desenvolvimento:

com o comando: npm run dev

4. Para gerar o build de produção (arquivos estáticos na pasta dist/ para o Nginx):

Bash
npm run build

6. Configuração do Banco de Dados
O sistema utiliza MySQL com criação automática de tabelas via Hibernate (spring.jpa.hibernate.ddl-auto=update) e criação automática do schema via parâmetro JDBC (createDatabaseIfNotExist=true).

Ambiente Local (XAMPP):

Host: localhost | Porta: 3307 | Banco: carros | Usuário: root (sem senha)

Ambiente de Produção (AWS EC2):

Host: localhost | Porta: 3306 | Banco: rafael | Usuário configurado via variáveis de ambiente.

Caso deseje criar o banco manualmente antes da primeira execução:

SQL

CREATE DATABASE IF NOT EXISTS carros;

7. Variáveis de Ambiente Necessárias
Todos os microsserviços aceitam configuração externa via variáveis de ambiente (com valores padrão para desenvolvimento local).


# Configuração das Variáveis de Ambiente

Este documento apresenta as variáveis de ambiente necessárias para configurar a conexão com o banco de dados MySQL e o serviço RabbitMQ em ambiente de produção.

## Variáveis de Ambiente

| Variável | Descrição | Exemplo (Produção) |
|---|---|---|
| `DB_HOST` | Endereço do servidor MySQL | `localhost` |
| `DB_PORT` | Porta do MySQL | `3306` |
| `DB_NAME` | Nome do banco de dados | `rafael` |
| `DB_USER` | Usuário do banco de dados | `<USUARIO_BANCO>` |
| `DB_PASS` | Senha do banco de dados | `<SENHA_BANCO>` |
| `RABBITMQ_HOST` | Endereço do servidor RabbitMQ | `localhost` |
| `RABBITMQ_PORT` | Porta AMQP do RabbitMQ | `5672` |
| `RABBITMQ_USER` | Usuário do RabbitMQ | `<USUARIO_RABBITMQ>` |
| `RABBITMQ_PASS` | Senha do RabbitMQ | `<SENHA_RABBITMQ>` |


# Configuração do RabbitMQ
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USER=<USUARIO_RABBITMQ>
RABBITMQ_PASS=<SENHA_RABBITMQ>
```

## Observações

- Substitua os valores de exemplo pelas credenciais reais do ambiente de produção.
- Mantenha as credenciais protegidas e nunca as compartilhe

8. Instruções para Executar os Testes
Testes Unitários do Backend (JUnit 5 + Mockito)
Na raiz de cada microsserviço, execute:

Bash
mvn test

Testes do Frontend (Vitest + React Testing Library)
Na raiz do repositório lojaCarrov3-FrontEnd, execute:

Bash
npm test

9. Endereço da Aplicação Publicada
Frontend (AWS EC2 / Nginx): http://<IP_PUBLICO_EC2> (substituir pelo IP público após o deploy)

10. Credenciais de Demonstração
Contas exclusivas para avaliação do sistema em ambiente de demonstração (não representam credenciais reais de infraestrutura ou produção):





