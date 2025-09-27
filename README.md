# DTV Microservices Boilerplate

Este projeto é um **boilerplate para arquitetura de microserviços** usando NestJS, projetado para ser a base de todos os próximos serviços que serão desenvolvidos pela equipe. A arquitetura implementa o padrão **API Gateway** com microserviços independentes comunicando-se via TCP.

## 🏗️ Arquitetura

### Visão Geral
<img width="1025" height="549" alt="image" src="https://github.com/user-attachments/assets/116e93f5-9739-461f-9928-8755f49dc5ef" />

```
┌─────────────────────────────────────────────────────────────────┐
│                        Internet/Client                          │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP Requests
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                 API Gateway (Port 3000)                        │
│               dtv-api-gateway                                   │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ • Recebe requisições HTTP                                   ││
│  │ • Roteia para microserviços apropriados                    ││
│  │ • Transforma HTTP → TCP                                     ││
│  │ • Agregação de respostas                                    ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────┬───────────────────────────────────────────┘
                      │ TCP Communication
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Microserviços                                │
│                                                                 │
│  ┌──────────────────────┐    ┌──────────────────────────────┐   │
│  │   POC Service        │    │    Users Service             │   │
│  │   (Port 3002)        │    │    (Port 3001)               │   │
│  │                      │    │                              │   │
│  │ • Lógica específica  │    │ • Lógica específica          │   │
│  │ • Message Patterns   │    │ • Message Patterns           │   │
│  │ • Business Rules     │    │ • Business Rules             │   │
│  └──────────────────────┘    └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Componentes Principais

#### 1. **API Gateway** (`apps/dtv-api-gateway`)
- **Porta**: 3000
- **Responsabilidade**: Ponto de entrada único para todas as requisições HTTP
- **Funcionalidades**:
  - Roteamento de requisições para microserviços específicos
  - Transformação de HTTP para comunicação TCP
  - Validação de entrada
  - Tratamento de erros centralizado

#### 2. **Microserviços** (`apps/{service-name}`)
- **POC Service**: Porta 3002
- **Users Service**: Porta 3001
- **Responsabilidade**: Implementação da lógica de negócio específica
- **Comunicação**: TCP via Message Patterns do NestJS

#### 3. **Contracts Library** (`libs/contracts`)
- **Responsabilidade**: Definições compartilhadas entre gateway e microserviços
- **Conteúdo**:
  - DTOs (Data Transfer Objects)
  - Message Patterns
  - Interfaces compartilhadas

## 📁 Estrutura do Projeto

```
dtv-microservices/
├── apps/                           # Aplicações
│   ├── dtv-api-gateway/           # Gateway principal
│   │   ├── src/
│   │   │   ├── main.ts            # Entry point do gateway
│   │   │   ├── dtv-api-gateway.module.ts
│   │   │   ├── poc/               # Módulo POC no gateway
│   │   │   │   ├── poc.controller.ts    # Controller HTTP
│   │   │   │   ├── poc.service.ts       # Service que comunica via TCP
│   │   │   │   └── poc.module.ts        # Module com ClientProxy
│   │   │   └── users/             # Módulo Users no gateway
│   │   └── test/
│   ├── poc/                       # Microserviço POC
│   │   ├── src/
│   │   │   ├── main.ts            # Bootstrap do microserviço TCP
│   │   │   ├── poc.controller.ts  # Controller com @MessagePattern
│   │   │   ├── poc.service.ts     # Lógica de negócio
│   │   │   └── poc.module.ts
│   │   └── test/
│   └── users/                     # Microserviço Users
│       ├── src/
│       │   ├── main.ts
│       │   ├── users.controller.ts
│       │   ├── users.service.ts
│       │   └── users.module.ts
│       └── test/
├── libs/                          # Bibliotecas compartilhadas
│   └── contracts/                 # Contratos entre serviços
│       └── src/
│           ├── poc/
│           │   ├── create-poc.dto.ts
│           │   ├── poc.dto.ts
│           │   ├── poc.patterns.ts    # Message patterns
│           │   └── update-poc.dto.ts
│           └── users/
│               ├── user.dto.ts
│               └── users.patterns.ts
├── package.json                   # Dependências do monorepo
├── nest-cli.json                  # Configuração do NestJS CLI
└── tsconfig.json                  # TypeScript config base
```

## 🔄 Como Funciona a Comunicação

### 1. Fluxo de Requisição HTTP → Microserviço

```typescript
// 1. Cliente faz requisição HTTP
POST /poc
{
  "name": "Novo POC"
}

// 2. Gateway recebe no controller
@Controller('poc')
export class PocController {
  @Post()
  create(@Body() createPocDto: CreatePocDto) {
    return this.pocService.create(createPocDto); // Delega para o service
  }
}

// 3. Service do gateway envia mensagem TCP para microserviço
@Injectable()
export class PocService {
  constructor(@Inject('POC_CLIENT') private readonly pocClient: ClientProxy) {}
  
  create(createPocDto: CreatePocDto) {
    return this.pocClient.send(POC_PATTERNS.CREATE, createPocDto);
  }
}

// 4. Microserviço recebe e processa
@Controller()
export class PocController {
  @MessagePattern(POC_PATTERNS.CREATE)
  create(@Payload() createPocDto: CreatePocDto) {
    return this.pocService.create(createPocDto);
  }
}
```

### 2. Message Patterns
Os patterns são definidos na biblioteca de contratos e usados tanto no gateway quanto nos microserviços:

```typescript
// libs/contracts/src/poc/poc.patterns.ts
export const POC_PATTERNS = {
  CREATE: 'poc.create',
  FIND_ALL: 'poc.findAll',
  FIND_ONE: 'poc.findOne',
  UPDATE: 'poc.update',
  REMOVE: 'poc.remove',
};
```

### 3. Configuração de Cliente TCP
No gateway, cada microserviço é configurado como um cliente TCP:

```typescript
// apps/dtv-api-gateway/src/poc/poc.module.ts
ClientsModule.register([
  {
    name: 'POC_CLIENT',
    transport: Transport.TCP,
    options: {
      port: 3002, // Porta do microserviço POC
    },
  },
])
```

## 🚀 Como Executar

### Desenvolvimento
```bash
# Instalar dependências
pnpm install

# Executar todos os serviços em modo desenvolvimento
# Gateway
pnpm run start:dev dtv-api-gateway

# Microserviços (em terminais separados)
pnpm run start:dev poc
pnpm run start:dev users
```

### Produção
```bash
# Build
pnpm run build

# Executar
pnpm run start:prod
```

### Portas dos Serviços
- **API Gateway**: 3000
- **Users Service**: 3001  
- **POC Service**: 3002

## 📈 Como Escalar: Adicionando Novos Microserviços

### 1. Gerar o Novo Microserviço
```bash
# Gerar nova aplicação
nest generate app nome-do-servico

# Gerar biblioteca de contratos (se necessário)
nest generate library contracts-nome-do-servico
```

### 2. Configurar o Microserviço
```typescript
// apps/nome-do-servico/src/main.ts
async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NomeDoServicoModule,
    {
      transport: Transport.TCP,
      options: {
        port: parseInt(process.env.PORT || '3003', 10), // Nova porta
      },
    },
  );
  await app.listen();
}
```

### 3. Definir Contratos
```typescript
// libs/contracts/src/nome-do-servico/patterns.ts
export const NOME_DO_SERVICO_PATTERNS = {
  CREATE: 'nome-do-servico.create',
  FIND_ALL: 'nome-do-servico.findAll',
  // ... outros patterns
};

// libs/contracts/src/nome-do-servico/dto.ts
export class NomeDoServicoDto {
  id: string;
  // ... outras propriedades
}
```

### 4. Implementar Controller no Microserviço
```typescript
// apps/nome-do-servico/src/nome-do-servico.controller.ts
@Controller()
export class NomeDoServicoController {
  @MessagePattern(NOME_DO_SERVICO_PATTERNS.CREATE)
  create(@Payload() createDto: CreateNomeDoServicoDto) {
    return this.service.create(createDto);
  }
}
```

### 5. Adicionar ao Gateway
```typescript
// apps/dtv-api-gateway/src/nome-do-servico/nome-do-servico.module.ts
@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'NOME_DO_SERVICO_CLIENT',
        transport: Transport.TCP,
        options: {
          port: 3003, // Porta do novo microserviço
        },
      },
    ]),
  ],
  providers: [NomeDoServicoService],
  controllers: [NomeDoServicoController],
})
export class NomeDoServicoModule {}
```

### 6. Implementar Service no Gateway
```typescript
// apps/dtv-api-gateway/src/nome-do-servico/nome-do-servico.service.ts
@Injectable()
export class NomeDoServicoService {
  constructor(
    @Inject('NOME_DO_SERVICO_CLIENT') 
    private readonly client: ClientProxy
  ) {}
  
  create(createDto: CreateNomeDoServicoDto) {
    return this.client.send(NOME_DO_SERVICO_PATTERNS.CREATE, createDto);
  }
}
```

### 7. Registrar no Gateway Principal
```typescript
// apps/dtv-api-gateway/src/dtv-api-gateway.module.ts
@Module({
  imports: [
    UsersModule, 
    PocModule, 
    NomeDoServicoModule // Adicionar aqui
  ],
  // ...
})
export class DtvApiGatewayModule {}
```

## 🛠️ Convenções e Boas Práticas

### Nomenclatura
- **Microserviços**: `kebab-case` (ex: `user-management`)
- **Controllers**: `PascalCase` + `Controller` (ex: `UserController`)
- **Services**: `PascalCase` + `Service` (ex: `UserService`)
- **DTOs**: `PascalCase` + `Dto` (ex: `CreateUserDto`)
- **Message Patterns**: `UPPER_SNAKE_CASE` (ex: `USER_PATTERNS`)

### Estrutura de Pastas
```
apps/novo-servico/
├── src/
│   ├── main.ts                 # Bootstrap do microserviço
│   ├── {servico}.module.ts     # Módulo principal
│   ├── {servico}.controller.ts # Controller com @MessagePattern
│   ├── {servico}.service.ts    # Lógica de negócio
│   └── {servico}.service.spec.ts
└── test/
    └── app.e2e-spec.ts
```

### Patterns de Comunicação
- Use sempre os patterns definidos em `libs/contracts`
- Siga o padrão: `{resource}.{action}` (ex: `user.create`, `order.findAll`)
- Mantenha consistência entre gateway e microserviços

### Tratamento de Erros
- Criar método custom que nem o que está sendo usado no orquestrador atual (tryCatch)

### Validação
- Use class-validator nos DTOs
- Valide tanto no gateway (HTTP) quanto no microserviço
- DTOs do gateway podem ser diferentes dos DTOs dos microserviços

## ⚙️ Configuração de Ambiente (Env Service)

### Por que Implementar um Env Module Compartilhado?

**Problema**: Cada microserviço gerencia suas próprias configurações de forma independente, levando a:
- Duplicação de lógica de configuração
- Inconsistências entre serviços
- Dificuldade para gerenciar diferentes ambientes (dev, staging, prod)
- Falta de validação centralizada
- Configurações hardcoded espalhadas pelo código

**Solução**: Um módulo compartilhado de configuração que centralize e padronize o gerenciamento de variáveis de ambiente.

### O que Deve Ser Implementado

#### 1. **Configuration Service Centralizado**
- **O que fazer**: Criar um service que encapsule o acesso a todas as variáveis de ambiente
- **Por que**: Evita `process.env` espalhado pelo código e centraliza a lógica de defaults
- **Como**: Usar `@nestjs/config` com interfaces tipadas para diferentes categorias (database, redis, microservices)

#### 2. **Validação de Configuração**
- **O que fazer**: Implementar validação automática das variáveis de ambiente no startup
- **Por que**: Falha rápida se configurações obrigatórias estiverem ausentes ou inválidas
- **Como**: Usar `class-validator` para validar um DTO de configuração

#### 3. **Tipagem Strong das Configurações**
- **O que fazer**: Criar interfaces TypeScript para cada categoria de configuração
- **Por que**: IntelliSense, detecção de erros em tempo de compilação, documentação automática
- **Como**: Interfaces separadas para `AppConfig`, `DatabaseConfig`, `MicroserviceConfig`, etc.

#### 4. **Dynamic Module Registration**
- **O que fazer**: Configurar clientes TCP dinamicamente usando o configuration service
- **Por que**: Remove hardcoding de hosts/portas, facilita deploy em diferentes ambientes
- **Como**: `ClientsModule.registerAsync()` com factory que injeta o configuration service

#### 5. **Environment-Aware Defaults**
- **O que fazer**: Diferentes defaults baseados no ambiente (development, production, test)
- **Por que**: Configurações apropriadas para cada ambiente sem duplicação de código
- **Como**: Lógica condicional baseada em `NODE_ENV`

#### 6. **Configuração de Microserviços Padronizada**
- **O que fazer**: Método padrão para descobrir host/porta de qualquer microserviço
- **Por que**: Facilita adição de novos serviços e deploy distribuído
- **Como**: Convenção de nomenclatura `{SERVICE_NAME}_HOST` e `{SERVICE_NAME}_PORT`

### Benefícios da Implementação

1. **Consistência**: Todos os serviços usam o mesmo padrão de configuração
2. **Manutenibilidade**: Mudanças de configuração em um local central
3. **Confiabilidade**: Validação automática previne erros em runtime
4. **Flexibilidade**: Fácil adaptação para diferentes ambientes
5. **Developer Experience**: IntelliSense e documentação automática
6. **DevOps Friendly**: Configuração via variáveis de ambiente padronizada

## 🔄 Contratos e Mappers Avançados

### Por que Separar Contratos Internos vs. Externos?

**Problema**: Usar os mesmos DTOs para comunicação interna e APIs públicas cria:
- Exposição acidental de dados sensíveis
- Acoplamento entre estruturas internas e públicas
- Dificuldade para evoluir APIs sem quebrar microserviços
- Falta de flexibilidade para diferentes formatos de resposta
- Validações inadequadas para diferentes contextos

**Solução**: Sistema de contratos duplos com mappers inteligentes para transformação de dados.

### Sistema de Contratos Internos vs. Externos

#### 1. **Contratos Internos** (`libs/contracts/src/{service}/internal/`)
- **O que são**: DTOs usados na comunicação TCP entre gateway e microserviços
- **Características**: Completos, com todos os campos necessários para operações internas
- **Por que**: Otimizados para performance e funcionalidade entre serviços
- **Conteúdo**: Dados técnicos, metadados, campos de auditoria, IDs numéricos

#### 2. **Contratos Externos** (`libs/contracts/src/{service}/external/`)
- **O que são**: DTOs expostos nas APIs públicas REST
- **Características**: Limpos, seguros, user-friendly
- **Por que**: Otimizados para consumo por clientes externos
- **Conteúdo**: Apenas dados necessários, IDs como strings, campos renomeados

#### 3. **Mappers** (`apps/dtv-api-gateway/src/{service}/mappers/`)
- **O que fazem**: Transformam dados entre contratos internos e externos
- **Responsabilidades**: 
  - Conversão de tipos (number → string)
  - Renomeação de campos (name → title)
  - Formatação de dados (Date → ISO string)
  - Mascaramento de informações sensíveis
  - Lógica condicional baseada em contexto

### O que Deve Ser Implementado

#### 1. **Estrutura de Contratos Separada**
- **O que fazer**: Organizar DTOs em pastas `internal/` e `external/`
- **Por que**: Separação clara de responsabilidades e casos de uso
- **Como**: Convenção de nomenclatura consistente

#### 2. **Mappers Context-Aware**
- **O que fazer**: Implementar transformações baseadas no contexto do usuário
- **Por que**: Diferentes dados para diferentes roles/permissões
- **Exemplos**: Admin vê dados completos, usuário comum vê dados filtrados

#### 3. **Transformações Inteligentes**
- **O que fazer**: Lógica de formatação e mascaramento automática
- **Por que**: Consistência e segurança automática
- **Casos**: Email mascarado, datas formatadas, campos renomeados

#### 4. **Validação Diferenciada**
- **O que fazer**: Diferentes regras de validação para interno vs externo
- **Por que**: Requisitos diferentes para cada contexto
- **Exemplo**: Campo obrigatório internamente pode ser opcional na API

#### 5. **Versionamento de APIs**
- **O que fazer**: Mappers permitem diferentes versões da API pública
- **Por que**: Evolução da API sem quebrar contratos internos
- **Benefício**: Backward compatibility

#### 6. **Data Security Layer**
- **O que fazer**: Mappers como camada de segurança automática
- **Por que**: Previne vazamento de dados sensíveis
- **Implementação**: Whitelist de campos seguros, blacklist automática

### Padrões de Implementação

#### **Mapper com Contexto de Usuário**
- Transformações baseadas em role/permissões
- Dados diferentes para admin vs usuário comum
- Mascaramento automático de informações sensíveis

#### **Transformações de Formato**
- Conversão automática de tipos (ID numérico → string)
- Formatação de datas para diferentes formatos
- Renomeação de campos para APIs mais friendly

#### **Validação em Camadas**
- Validação de entrada no gateway (external DTO)
- Validação de dados internos antes do microserviço
- Transformação segura entre camadas

#### **Error Mapping**
- Erros técnicos internos → mensagens user-friendly
- Status codes apropriados para cada contexto
- Informações de debug apenas em desenvolvimento

### Benefícios dos Mappers

#### **Separação de Responsabilidades**
- DTOs internos focam em funcionalidade
- DTOs externos focam em usabilidade
- Mappers gerenciam a transformação

#### **Flexibilidade de API**
- APIs podem evoluir independentemente
- Múltiplas versões da API com mesmo backend
- Customização por cliente/contexto

#### **Segurança por Design**
- Exposição controlada de dados
- Mascaramento automático
- Prevenção de vazamento de dados

#### **Manutenibilidade**
- Mudanças internas não afetam APIs
- Evolução gradual sem breaking changes
- Refatoração segura

#### **Testing Strategy**
- Testes de transformação isolados
- Validação de segurança automática
- Cobertura de casos edge

### Convenções Recomendadas

#### **Nomenclatura**
- Internal: `{Entity}Dto` (ex: `UserDto`)
- External: `{Entity}ResponseDto` / `Create{Entity}RequestDto`
- Mappers: `{Entity}Mapper`

#### **Estrutura de Pastas**
```
libs/contracts/src/{service}/
├── internal/          # DTOs para comunicação interna
├── external/          # DTOs para APIs públicas  
└── patterns.ts        # Message patterns
```

#### **Responsabilidades**
- **Internal DTOs**: Dados completos e técnicos
- **External DTOs**: Dados limpos e seguros
- **Mappers**: Lógica de transformação e segurança

1. **Separação de Responsabilidades**: DTOs internos focam na comunicação entre serviços, externos na API pública
2. **Flexibilidade**: Permite diferentes versões da API sem afetar a comunicação interna
3. **Segurança**: Controla quais dados são expostos externamente
4. **Evolução**: Facilita mudanças na API sem quebrar contratos internos
5. **Validação**: Diferentes regras de validação para contextos internos e externos

## 💡 Diretrizes de Implementação

### Estrutura Recomendada de Arquivos

```
libs/contracts/src/{service}/
├── internal/          # DTOs para comunicação interna TCP
│   ├── {entity}.dto.ts
│   └── create-{entity}.dto.ts
├── external/          # DTOs para APIs REST públicas  
│   ├── {entity}-response.dto.ts
│   └── create-{entity}-request.dto.ts
└── {service}.patterns.ts

apps/dtv-api-gateway/src/{service}/
├── mappers/
│   └── {entity}.mapper.ts
├── {service}.controller.ts
├── {service}.service.ts
└── {service}.module.ts
```

### Padrões de Nomenclatura
- **Contratos Internos**: `{Entity}Dto` (ex: `UserDto`)
- **Contratos Externos**: `{Entity}ResponseDto`, `Create{Entity}RequestDto`
- **Mappers**: `{Entity}Mapper`
- **Services**: Context-aware methods com user permissions

### Implementação Sugerida

#### **Phase 1: Estrutura Base**
1. Criar pastas `internal/` e `external/` nos contratos
2. Mover DTOs existentes para `internal/`
3. Criar versões simplificadas em `external/`

#### **Phase 2: Mappers**
1. Implementar mappers básicos (conversão simples)
2. Adicionar context-awareness (user role/permissions)
3. Implementar transformações de segurança (mascaramento)

#### **Phase 3: Validação e Segurança**
1. Diferentes validações por contexto
2. Testes de transformação
3. Auditoria de exposição de dados

## 📚 Tecnologias Utilizadas

- **NestJS**: Framework Node.js para construção de aplicações escaláveis
- **@nestjs/microservices**: Comunicação entre microserviços
- **@nestjs/config**: Gerenciamento centralizado de configurações
- **TCP Transport**: Comunicação rápida e confiável entre serviços
- **TypeScript**: Tipagem estática
- **class-validator & class-transformer**: Validação e transformação de dados
- **RxJS**: Programação reativa para streams de dados
- **PNPM**: Gerenciador de pacotes eficiente
- **Jest**: Framework de testes

## 🧪 Testes

### Estrutura de Testes
- **Unit Tests**: `*.spec.ts` - Testes unitários dos services e controllers
- **Integration Tests**: `*.e2e-spec.ts` - Testes de integração end-to-end

### Executar Testes
```bash
# Todos os testes
pnpm test

# Testes específicos de um projeto
pnpm test poc
pnpm test dtv-api-gateway

# Coverage
pnpm test:cov

# E2E
pnpm test:e2e
```

## 🔮 Próximos Passos

### Melhorias Futuras
1. **Service Discovery**: Implementar descoberta automática de serviços
2. **Load Balancing**: Balanceamento de carga entre instâncias
3. **Circuit Breaker**: Implementar circuit breaker para resiliência
4. **Monitoring**: Adicionar logs estruturados e métricas
5. **Authentication**: Implementar autenticação/autorização no gateway
6. **API Documentation**: Swagger/OpenAPI documentation
7. **Docker**: Containerização dos serviços
8. **Database**: Integração com bancos de dados específicos por microserviço

### Extensões Recomendadas
- **Redis**: Para cache distribuído
- **RabbitMQ/Kafka**: Para comunicação assíncrona
- **Prisma/TypeORM**: Para persistência de dados
- **Winston**: Para logging estruturado
- **Helmet**: Para segurança HTTP
---# dtv-microservices
