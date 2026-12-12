// Banco de palavras do TecBomba. Só texto: `palavras.ts` transforma em formas aceitas (sem acento, plurais, verbos conjugados).
// Formato: palavras separadas por espaço ou quebra de linha. `_` vira espaço (ex.: placa_de_vídeo; o aluno pode digitar com ou sem espaço).
// Em cada grupo, as mais conhecidas da turma vêm primeiro: os exemplos mostrados na TV saem do começo da lista.
// Palavra nova: coloque no grupo certo e rode `npm test` (confere duplicadas e o tamanho do banco).

// Substantivos: ganham plural automático (cabo → cabos, conexão → conexões, servidor → servidores).
export const SUBSTANTIVOS: Record<string, string> = {
  hardware: `
computador notebook chromebook teclado mouse monitor tela impressora gabinete processador memória placa placa-mãe
cooler fonte webcam microfone fone headset pendrive pen-drive cabo tomada bateria carregador tecla botão
celular smartphone tablet laptop desktop netbook torre periférico dispositivo equipamento componente peça
touchpad trackpad mousepad câmera caixa_de_som alto-falante subwoofer scanner escâner projetor multifuncional
estabilizador nobreak filtro_de_linha régua extensão adaptador conector entrada saída porta slot soquete
placa_de_vídeo placa_de_rede placa_de_som placa_de_captura processador_gráfico chip chipset núcleo transistor
memória_ram pente pente_de_memória disco disco_rígido unidade leitor gravador drive cartão cartão_de_memória
disquete fita cartucho toner tinta papel bandeja rolo cabeçote impressão
ventoinha ventilador dissipador pasta_térmica radiador water_cooler gabinete_gamer painel lateral
barramento trilha circuito capacitor resistor jumper parafuso chave_de_fenda pulseira_antiestática multímetro
alicate testador pinça lanterna pincel soprador aspirador álcool_isopropílico flanela
tela_sensível monitor_gamer teclado_mecânico teclado_numérico mouse_gamer mouse_sem_fio joystick controle
gamepad volante manete console videogame óculos_de_realidade_virtual realidade_virtual
sensor leitor_biométrico biometria caneta caneta_digital mesa_digitalizadora lousa_digital totem
servidor rack switch hub roteador modem antena repetidor nobreak
polegada pixel resolução frequência voltagem tensão corrente potência energia watt volt hertz
bit byte kilobyte megabyte gigabyte terabyte petabyte capacidade armazenamento velocidade temperatura
led display painel_led fone_de_ouvido alto-falante teclado_sem_fio carregador_portátil power_bank
dock docking_station hub_usb pendrive_bootável cartão_sd micro_sd leitor_de_cartão gravador_de_dvd
placa_de_expansão fonte_de_alimentação conector_de_energia cabo_de_força cabo_de_vídeo cabo_usb cabo_hdmi
cabo_de_rede patch_cord tela_touch tela_dobrável câmera_de_segurança impressora_3d robô robótica drone
smartwatch relógio_inteligente pulseira_inteligente fone_bluetooth caixa_bluetooth assistente_virtual
microcontrolador placa_arduino kit_robótico motor servo atuador lâmpada_inteligente tomada_inteligente
fechadura_digital campainha_digital termostato
`,
  redes: `
rede internet roteador wifi wi-fi modem switch cabo_de_rede sinal conexão servidor cliente navegador site
endereço provedor operadora antena repetidor ponto_de_acesso fibra fibra_óptica satélite rádio
protocolo pacote porta canal frequência banda largura_de_banda velocidade latência ping perda_de_pacote
topologia estrela anel barramento malha árvore híbrida nó enlace backbone link hiperlink
lan wan man pan wlan vlan vpn proxy firewall gateway dns dhcp nat ip ipv4 ipv6 mac tcp udp http https ftp
endereço_ip máscara máscara_de_rede sub-rede ip_fixo ip_dinâmico porta_lógica porta_física
ethernet wireless rede_sem_fio rede_cabeada rede_local rede_doméstica rede_pública rede_privada rede_mesh
intranet extranet nuvem computação_em_nuvem data_center datacenter hospedagem domínio url
navegação download upload streaming transmissão recepção comunicação conectividade cobertura alcance
interferência obstáculo parede ruído atenuação colisão congestionamento tráfego monitoramento
crimpagem alicate_de_crimpar conector_rj45 testador_de_cabo par_trançado cabo_coaxial cabo_utp patch_panel
tomada_de_rede ponto_de_rede rack_de_rede organizador_de_cabos canaleta
camada modelo_osi camada_física camada_de_enlace camada_de_rede camada_de_transporte camada_de_aplicação
segmento quadro datagrama cabeçalho handshake conexão_segura sessão porta_padrão
web página internet_das_coisas iot casa_inteligente automação dispositivo_inteligente central
tecnologia_sem_fio bluetooth nfc infravermelho 3g 4g 5g lte zigbee radiofrequência micro-ondas
servidor_web servidor_dns servidor_de_arquivos servidor_de_impressão servidor_de_email
cliente_servidor ponto_a_ponto peer
roteamento rota tabela_de_rotas comutação encaminhamento broadcast unicast multicast
largura sinal_fraco sinal_forte rede_lenta rede_instável queda queda_de_conexão oscilação
senha_do_wifi nome_da_rede ssid wpa wpa2 wpa3 wep criptografia
`,
  sistema: `
sistema sistema_operacional windows linux ubuntu android arquivo pasta programa janela ícone atalho lixeira
área_de_trabalho barra_de_tarefas menu menu_iniciar explorador explorador_de_arquivos gerenciador gerenciador_de_tarefas
painel_de_controle configuração usuário conta perfil administrador senha login logout inicialização boot
desligamento reinicialização hibernação suspensão bloqueio tela_de_bloqueio papel_de_parede tema plano_de_fundo
diretório subpasta raiz caminho extensão nome tamanho propriedade permissão leitura escrita execução
processo tarefa serviço driver atualização instalação desinstalação instalador versão patch backup restauração
ponto_de_restauração registro log evento notificação relógio calendário widget janela_ativa aba guia
área_de_transferência captura captura_de_tela print screenshot zoom lupa teclado_virtual
partição formatação sistema_de_arquivos unidade disco_local memória_virtual multitarefa multiusuário monousuário
kernel núcleo terminal prompt prompt_de_comando console comando shell script bash powershell
gerenciador_de_pacotes pacote repositório dependência biblioteca
interface interface_gráfica linha_de_comando ambiente_gráfico desktop_linux distribuição distro
debian fedora mint chromeos macos ios
máquina_virtual virtualização hipervisor contêiner container docker emulador
desempenho uso_de_cpu uso_de_memória lentidão travamento congelamento tela_azul erro falha bug reinício
modo_de_segurança modo_avião modo_escuro modo_claro economia_de_energia bateria brilho volume som
acessibilidade narrador lupa teclado_de_tela legenda contraste
conta_local conta_microsoft conta_google sincronização armazenamento_local espaço_livre limpeza_de_disco
desfragmentação verificação_de_disco atualização_automática loja_de_aplicativos play_store microsoft_store
data hora fuso_horário idioma região teclado_abnt layout atalho_de_teclado
explorer finder dock lançador menu_de_contexto clique_direito duplo_clique arrastar_e_soltar
copiar_e_colar recortar_e_colar desfazer refazer seleção arquivo_oculto arquivo_compactado arquivo_temporário
pasta_compartilhada pasta_pessoal documentos downloads imagens músicas vídeos favoritos histórico
recurso hardware_virtual firmware bios uefi cmos post setup inicializador bootloader grub
sudo root superusuário grupo chmod mkdir apt
`,
  software: `
software aplicativo app programa navegador antivírus editor planilha documento apresentação slide jogo
editor_de_texto editor_de_imagem editor_de_vídeo editor_de_código bloco_de_notas calculadora calendário agenda
texto fonte negrito itálico sublinhado tachado parágrafo margem recuo espaçamento alinhamento cabeçalho rodapé
página numeração sumário índice título subtítulo marcador lista tabela coluna linha célula borda sombreamento
estilo formatação ortografia corretor dicionário revisão comentário sugestão histórico_de_versões
quebra_de_página quebra_de_linha orientação retrato paisagem tamanho_do_papel impressão visualização
fórmula função soma média máximo mínimo contagem porcentagem gráfico filtro classificação ordenação
planilha_eletrônica aba célula_ativa intervalo referência valor resultado dado dados
gráfico_de_barras gráfico_de_pizza gráfico_de_linhas legenda eixo rótulo
apresentação_de_slides transição animação tema modelo layout imagem figura forma ícone vídeo áudio
word excel powerpoint writer calc impress docs sheets slides drive gmail outlook classroom meet
google google_docs google_planilhas google_apresentações google_drive google_meet google_classroom
chrome firefox edge opera safari brave navegador_web pesquisa buscador busca mecanismo_de_busca
favorito marcador histórico cookie cache download extensão complemento plugin
compactador zip rar descompactador leitor_de_pdf pdf
paint photoshop gimp canva figma blender capcut inkscape krita scratch
email e-mail correio correio_eletrônico caixa_de_entrada caixa_de_saída anexo assunto destinatário remetente
cópia cópia_oculta spam lixo_eletrônico rascunho assinatura mensagem resposta encaminhamento
chat conversa videochamada chamada_de_vídeo reunião reunião_online webinar transmissão_ao_vivo live
whatsapp telegram discord youtube instagram tiktok facebook twitter linkedin spotify netflix twitch
compartilhamento colaboração edição_online coautoria permissão_de_acesso link_de_compartilhamento
quadro cartão kanban trello lista_de_tarefas tarefa prazo lembrete notificação
licença licença_gratuita software_livre código_aberto software_proprietário freeware shareware demo
pirataria cópia_pirata jogo_online jogo_educativo emulador simulador laboratório_virtual
atualização versão_nova instalação configuração preferência personalização ajuste opção recurso
ferramenta ferramenta_online plataforma sistema_web portal ambiente_virtual
tradutor assistente inteligência_artificial chatbot robô_de_conversa ia leitor_de_tela
mapa gps localização navegação_por_satélite
`,
  seguranca: `
segurança senha antivírus firewall vírus malware backup privacidade proteção golpe hacker
cibersegurança segurança_digital segurança_da_informação ameaça ataque invasão invasor vulnerabilidade falha
senha_forte senha_fraca autenticação verificação verificação_em_duas_etapas dois_fatores código_de_verificação
token biometria impressão_digital reconhecimento_facial digital_biométrica pin padrão_de_desbloqueio
criptografia chave chave_pública chave_privada certificado certificado_digital assinatura_digital cadeado
worm verme trojan cavalo_de_troia spyware adware ransomware rootkit keylogger botnet bot zumbi
phishing pescaria_digital golpista fraude fraudador cracker pirata engenharia_social isca
spam spoofing ddos negação_de_serviço sequestro sequestro_de_dados resgate vazamento vazamento_de_dados
dado_pessoal dado_sensível lgpd lei consentimento titular controlador operador encarregado anonimização
sigilo confidencialidade integridade disponibilidade autenticidade rastreabilidade
cópia_de_segurança quarentena varredura verificação_completa assinatura_de_vírus atualização_de_segurança
perfil_falso conta_falsa fake fake_news desinformação boato cyberbullying discurso_de_ódio
cookie rastreamento rastreador anúncio propaganda janela_pop-up pop-up redirecionamento
navegação_anônima aba_anônima modo_anônimo captcha gerenciador_de_senhas senha_mestra
bloqueio_de_tela bloqueio_automático controle_dos_pais filtro_de_conteúdo
política_de_senhas política_de_segurança permissão_mínima auditoria monitoramento alerta incidente
ids ips antispam antimalware backdoor exploit brecha porta_aberta acesso_indevido acesso_não_autorizado
hacker_ético pentest teste_de_invasão
link_suspeito anexo_suspeito site_falso site_seguro remetente_falso mensagem_falsa promoção_falsa
download_pirata programa_pirata pendrive_infectado
`,
  programacao: `
programação código programa programador algoritmo lógica variável função comando linguagem site aplicativo
linguagem_de_programação lógica_de_programação pseudocódigo fluxograma passo instrução sequência
condição condicional decisão repetição laço loop contador acumulador
constante tipo tipo_de_dado texto número inteiro decimal booleano verdadeiro falso nulo vazio
string array vetor matriz lista pilha fila dicionário objeto classe método atributo propriedade
parâmetro argumento retorno entrada saída resultado operador operação comparação expressão
soma subtração multiplicação divisão resto potência raiz
evento clique tecla mouse temporizador animação colisão personagem cenário sprite pontuação fase
bloco blocos scratch python javascript typescript java php html css sql kotlin swift ruby rust go
react vue angular laravel node nodejs express vite npm
compilador compilação interpretador sintaxe erro_de_sintaxe exceção bug depuração debug depurador
teste teste_automatizado console terminal comentário indentação chave colchete parêntese ponto_e_vírgula
biblioteca framework módulo pacote importação exportação dependência versão
banco_de_dados tabela registro campo chave_primária chave_estrangeira consulta relacionamento
mysql postgresql sqlite mongodb planilha_de_dados
api endpoint requisição resposta json xml rota servidor_local localhost porta
frontend backend fullstack interface design layout tela componente botão formulário campo_de_texto
menu cabeçalho rodapé seção imagem link página_web site_responsivo responsividade
tag elemento atributo seletor classe estilo cor fundo borda margem espaçamento fonte tamanho
git github gitlab commit branch merge push pull clone repositório versionamento
hospedagem domínio deploy publicação produção desenvolvimento
ide editor vscode extensão terminal_integrado
script automação robô bot inteligência_artificial ia aprendizado_de_máquina modelo treinamento dado
desenvolvedor desenvolvedora programadora engenheiro_de_software analista testador designer
jogo_digital game_design level nível chefe vida moeda inventário placar ranking pódio
projeto protótipo requisito documentação manual tutorial exemplo desafio exercício solução
arquivo_html arquivo_css arquivo_javascript pasta_do_projeto estrutura organização
navegador console_do_navegador inspecionar_elemento devtools
`,
  suporte: `
suporte suporte_técnico técnico atendimento atendente cliente usuário chamado problema solução diagnóstico
manutenção manutenção_preventiva manutenção_corretiva reparo conserto troca peça orçamento garantia
help_desk helpdesk service_desk central_de_atendimento ticket protocolo número_do_chamado
solicitação incidente pedido reclamação dúvida pergunta orientação instrução
procedimento documentação manual tutorial passo_a_passo checklist relatório registro histórico
prioridade urgência prazo fila triagem nível escalonamento retorno encerramento acompanhamento
atendimento_remoto acesso_remoto suporte_remoto atendimento_presencial visita_técnica bancada
anydesk teamviewer área_de_trabalho_remota compartilhamento_de_tela
comunicação empatia paciência cordialidade educação escuta escuta_ativa clareza respeito ética sigilo
feedback avaliação satisfação elogio pesquisa_de_satisfação
teste testador_de_fonte multímetro pulseira ferramenta kit kit_de_ferramentas
limpeza poeira sujeira superaquecimento aquecimento temperatura ruído barulho cheiro_de_queimado
lentidão travamento falha defeito tela_preta tela_azul sem_imagem sem_som sem_internet sem_sinal
bipe beep código_de_erro mensagem_de_erro sintoma causa hipótese teste_de_hipótese
formatação reinstalação backup recuperação restauração atualização_de_driver troca_de_peça
inventário patrimônio etiqueta estoque nota_fiscal
empresa negócio empreendedor empreendedorismo oportunidade serviço produto preço venda compra loja
mercado concorrência marketing divulgação cliente_satisfeito fidelização
projeto gerenciamento_de_projetos gerente equipe líder membro reunião tarefa meta objetivo escopo prazo
cronograma planejamento entrega etapa fase risco recurso custo kanban scrum sprint backlog quadro
`,
  internet: `
internet online offline site blog vlog podcast stream post postagem publicação curtida comentário seguidor
perfil hashtag meme emoji figurinha gif vídeo foto imagem áudio música som
rede_social influenciador youtuber gamer streamer criador_de_conteúdo canal inscrito inscrição
notificação mensagem grupo comunidade fórum enquete story stories reels feed tendência
jpg jpeg png gif webp svg mp3 mp4 wav avi mov pdf docx xlsx pptx txt csv zip rar exe iso apk
qr_code código_qr código_de_barras wiki wikipédia enciclopédia notícia reportagem fonte_confiável
pesquisa resultado_de_pesquisa palavra-chave filtro_de_busca imagem_digital foto_digital
compra_online loja_virtual comércio_eletrônico e-commerce carrinho pix boleto pagamento cartão_de_crédito
banco_digital aplicativo_do_banco
ensino_a_distância aula_online curso_online plataforma_de_ensino atividade_online prova_online
mapa_digital previsão_do_tempo agenda_digital
`,
  jogos: `
jogo game videogame console controle joystick fase nível mapa cenário personagem jogador vida moeda
pontuação placar ranking recorde conquista troféu medalha missão desafio chefe inimigo poder item
inventário habilidade experiência partida rodada turno equipe time servidor_de_jogo multijogador
modo_história modo_online sala lobby avatar skin pele emote save checkpoint
gráfico textura polígono animação física colisão iluminação sombra trilha_sonora efeito_sonoro
lag ping travada queda_de_quadros taxa_de_quadros quadro fps tela_cheia janela resolução
minecraft roblox fortnite tetris pacman xadrez quebra-cabeça labirinto corrida simulador estratégia
`,
  web: `
site página portal blog loja aplicativo_web formulário cadastro login senha botão menu barra_de_busca
banner rodapé cabeçalho link imagem vídeo galeria carrossel ícone favicon tema modo_escuro
endereço_do_site domínio subdomínio hospedagem servidor_web certificado https cadeado navegador
aba janela nova_aba guia histórico favorito cookie cache sessão notificação permissão pop-up
pesquisa resultado anúncio propaganda algoritmo recomendação feed perfil conta usuário seguidor
mensagem_direta comentário curtida compartilhamento salvamento denúncia bloqueio
upload download arquivo_anexo nuvem drive pasta_compartilhada link_público
mapa_do_site acessibilidade carregamento velocidade_do_site página_inicial página_de_erro erro_404
captcha termo_de_uso política_de_privacidade aviso_de_cookies
`,
  eletronica: `
eletricidade eletrônica energia corrente tensão resistência potência circuito fio cabo plugue tomada
interruptor botão_liga_desliga fusível disjuntor aterramento fio_terra curto-circuito descarga
eletricidade_estática pilha bateria carregador fonte transformador estabilizador nobreak filtro
placa_eletrônica componente_eletrônico solda ferro_de_solda estanho multímetro protoboard
led lâmpada motor sensor relé chave alimentação consumo economia superaquecimento
`,
  midia: `
foto fotografia imagem pixel resolução qualidade filtro edição recorte brilho contraste saturação
vídeo filme clipe trailer tutorial videoaula gravação câmera microfone tripé iluminação cenário roteiro
áudio som música faixa podcast volume fone legenda tradução dublagem narração locução
formato arquivo_de_vídeo arquivo_de_áudio arquivo_de_imagem compressão qualidade_alta qualidade_baixa
transmissão_ao_vivo stream canal inscrito visualização curtida comentário miniatura capa
design cor paleta fonte logotipo logo marca identidade_visual banner cartaz panfleto infográfico
`,
  // Nomes de ações e de quem faz a ação (digitação, digitador...).
  acoes: `
digitação pesquisa instalação configuração conexão navegação impressão compartilhamento armazenamento
processamento carregamento travamento desligamento formatação programação atualização exclusão inclusão
gravação reprodução edição revisão correção seleção cópia colagem recorte transferência sincronização
autenticação autorização permissão verificação validação confirmação cancelamento bloqueio desbloqueio
criação remoção substituição limpeza montagem desmontagem troca conserto reparo teste análise avaliação
identificação investigação detecção prevenção proteção defesa infecção contaminação propagação invasão
criptografia decodificação codificação compressão compactação descompactação conversão exportação importação
inicialização reinicialização finalização execução compilação depuração implantação publicação hospedagem
transmissão recepção comunicação conversa mensagem envio recebimento resposta pergunta chamada ligação
organização classificação ordenação filtragem contagem medição comparação simulação emulação virtualização
renderização animação ilustração digitalização fotografia filmagem gravação captura modelagem impressão
apresentação exibição visualização personalização customização otimização aceleração calibragem
monitoração monitoramento rastreamento mapeamento auditoria espionagem vigilância denúncia
cadastro registro login acesso entrada saída retorno avanço pausa continuação repetição
navegador digitador programador processador roteador servidor editor leitor gravador carregador
estabilizador monitor computador usuário jogador visitante seguidor criador editor_de_vídeo desenvolvedor
operador administrador moderador avaliador corretor revisor apresentador instalador configurador
codificador decodificador compilador interpretador emulador simulador controlador sensor detector
conversor transmissor receptor amplificador regulador temporizador contador acumulador indicador
localizador buscador rastreador bloqueador filtro analisador gerador gerenciador organizador planejador
`,
  conceitos: `
informática tecnologia computação ciência_da_computação tecnologia_da_informação ti tic inovação
informação dado conhecimento sistema rede conexão comunicação mídia multimídia hipermídia conteúdo
digital analógico binário código bit byte cálculo lógica matemática algoritmo
entrada processamento saída armazenamento ciclo memória registro
usuário cliente servidor provedor fornecedor fabricante marca modelo série versão geração lançamento
plataforma ambiente interface experiência usabilidade acessibilidade inclusão_digital cidadania_digital
ética_digital netiqueta pegada_digital identidade_digital reputação_online direito_autoral plágio fonte
cultura_digital era_digital transformação_digital alfabetização_digital
mundo_virtual realidade_aumentada metaverso holograma avatar personagem
nuvem big_data ciência_de_dados estatística gráfico tabela painel dashboard relatório indicador métrica
inteligência_artificial algoritmo_de_recomendação robótica automação drone carro_autônomo
internet_das_coisas casa_inteligente cidade_inteligente sensor rotina cena gatilho regra ação
sustentabilidade lixo_eletrônico reciclagem descarte reaproveitamento consumo_de_energia
ergonomia postura cadeira mesa iluminação pausa saúde visão
profissão carreira estágio vaga currículo entrevista curso certificado diploma técnico_em_informática
laboratório sala_de_informática escola aula professor aluno turma atividade exercício prova nota
`,
  escritorio: `
documento texto arquivo pasta modelo formulário ficha tabela planilha relatório gráfico apresentação
memorando ofício carta currículo cartaz panfleto folheto convite certificado crachá etiqueta
página folha frente verso margem cabeçalho rodapé título tópico parágrafo frase palavra letra caractere
fonte tamanho_da_fonte cor_da_fonte realce marca-texto negrito itálico sublinhado maiúscula minúscula
alinhamento centralizado justificado recuo tabulação espaçamento entrelinha lista_numerada lista_com_marcadores
imagem figura ilustração forma caixa_de_texto wordart símbolo equação hiperlink nota_de_rodapé
coluna linha célula mesclagem bordas preenchimento cor_de_fundo largura altura
soma média máximo mínimo contagem condição se procv porcentagem total subtotal valor
filtro classificação gráfico_de_colunas gráfico_de_pizza minigráfico tabela_dinâmica
slide transição animação tema layout_de_slide anotação apresentador modo_apresentação
comentário sugestão revisão versão histórico compartilhamento permissão leitor comentarista editor
impressão visualização_de_impressão pdf exportação download
`,
};

// Siglas, marcas, comandos e nomes que não ganham plural automático.
export const TERMOS = `
cpu gpu ram rom ssd hdd hd usb usb-c hdmi vga dvi displayport rj45 rj11 sata nvme m2 bios uefi cmos
pc mac led lcd oled ips tft dpi fps rgb ppm wifi lan wan vpn dns dhcp nat tcp udp http https ftp smtp imap pop3 ssh
telnet html css xml json sql php api url www lgpd iot qr nfc
ipconfig ifconfig ping tracert traceroute netstat nslookup ls cd pwd cat cp mv rm sudo apt mkdir chmod
ctrl alt shift enter esc tab delete backspace capslock insert home end pageup pagedown printscreen f5 f11
windows linux ubuntu android chromeos macos ios debian fedora mint
google gmail youtube whatsapp instagram tiktok facebook twitter discord telegram spotify netflix twitch
word excel powerpoint writer calc impress docs sheets slides drive classroom meet teams zoom outlook
chrome firefox edge opera safari brave canva figma blender gimp scratch github gitlab vscode
javascript typescript python java php kotlin swift ruby rust react vue angular laravel node nodejs vite npm
intel amd nvidia ryzen geforce radeon dell lenovo samsung apple microsoft positivo acer asus
anydesk teamviewer trello alexa siri arduino raspberry
online offline wireless bluetooth software hardware malware spyware adware ransomware firmware freeware shareware
`;

// Adjetivos: ganham feminino e plural (conectado → conectada, conectados, conectadas).
export const ADJETIVOS = `
digital virtual remoto rápido lento seguro inseguro novo antigo moderno pesado leve
compatível incompatível portátil móvel externo interno físico lógico gratuito pago público privado
oculto visível ativo inativo automático manual interativo responsivo inteligente eletrônico elétrico
sem_fio wireless cabeado local global online offline instável estável forte fraco
original pirata falso verdadeiro confiável suspeito malicioso perigoso criptografado
gráfico visual sonoro textual numérico alfabético binário decimal hexadecimal
temporário permanente volátil interno compartilhado colaborativo educativo técnico tecnológico
operacional funcional ilegal legal pessoal sensível
`;

// Verbos regulares: viram infinitivo, gerúndio, particípio e as formas mais usadas (digita, digitou, digitam, digite...).
export const VERBOS = `
pesquisar digitar clicar salvar baixar instalar acessar conectar desligar ligar copiar colar apagar enviar
abrir fechar imprimir formatar configurar atualizar reiniciar navegar programar compartilhar editar excluir
buscar procurar teclar arrastar selecionar renomear mover organizar arquivar anexar desinstalar desconectar
travar destravar bloquear desbloquear proteger criptografar descriptografar codificar decodificar hackear invadir
infectar contaminar espalhar escanear varrer verificar checar testar diagnosticar identificar analisar avaliar
consertar reparar trocar substituir limpar montar desmontar encaixar plugar desplugar parafusar desparafusar
carregar descarregar armazenar guardar gravar apagar deletar remover recuperar restaurar sincronizar
transferir transmitir receber responder encaminhar postar publicar curtir comentar seguir marcar favoritar
logar deslogar cadastrar registrar autenticar autorizar liberar permitir negar cancelar confirmar validar
iniciar começar terminar finalizar encerrar concluir pausar continuar avançar voltar pular repetir
compactar descompactar zipar comprimir converter exportar importar inserir adicionar incluir anotar
calcular somar contar multiplicar dividir comparar ordenar classificar filtrar agrupar listar numerar
digitalizar fotografar filmar capturar printar gravar editar recortar girar redimensionar ajustar
alinhar centralizar justificar sublinhar destacar colorir pintar desenhar animar renderizar modelar projetar
apresentar exibir mostrar ocultar esconder minimizar maximizar restaurar expandir recolher rolar deslizar
tocar apertar pressionar segurar soltar soletrar escrever ler ver assistir ouvir escutar jogar
compilar executar rodar depurar debugar codar versionar commitar hospedar implantar integrar automatizar
declarar atribuir retornar chamar importar iterar percorrer comparar alternar mudar
monitorar rastrear mapear auditar espionar vigiar denunciar reportar relatar documentar registrar
atender ajudar auxiliar orientar explicar ensinar aprender estudar treinar praticar resolver solucionar
investigar medir inspecionar conferir checar priorizar agendar planejar entregar organizar gerenciar
conversar comunicar perguntar chamar ligar telefonar mandar avisar notificar alertar lembrar esquecer
personalizar customizar otimizar acelerar calibrar particionar clonar espelhar emular simular virtualizar
upar streamar googlar resetar zerar travar congelar aquecer esfriar resfriar ventilar energizar alimentar
estabilizar filtrar rotear comutar endereçar pingar crimpar cabear cadastrar acionar ativar desativar
habilitar desabilitar mostrar visualizar inspecionar navegar visitar entrar sair baixar subir
digitalizar escolher esconder vender comprar pagar economizar gastar ganhar perder vencer
proteger defender atacar roubar fraudar enganar desconfiar confiar
acessar baixar subir compartilhar chamar responder conectar reconectar recarregar atualizar
reinstalar reconfigurar reformatar reorganizar redigitar reenviar reabrir reiniciar religar reconectar
programar reprogramar desconfigurar desorganizar desinstalar desativar desmarcar desselecionar descurtir
bloquear silenciar arquivar fixar desafixar destacar reagir encaminhar
navegar explorar descobrir pesquisar consultar estudar revisar resumir copiar citar referenciar
calcular formular preencher completar classificar organizar formatar diagramar
apresentar narrar gravar editar legendar dublar publicar divulgar promover anunciar vender
conversar teclar falar mutar desmutar
cronometrar medir pesar comparar testar provar experimentar montar construir criar inventar inovar
energizar recarregar desligar ligar reiniciar resfriar limpar soprar aspirar lubrificar organizar etiquetar
cabear crimpar conectar testar pingar rotear configurar endereçar mascarar
cifrar decifrar codificar autenticar verificar detectar bloquear isolar eliminar remover
`;

// Verbos com formas especiais: "infinitivo: formas separadas por espaço".
export const IRREGULARES = `
fazer: faz fazem fez fizeram faço fazendo feito feita feitos feitas faça façam fazemos
refazer: refaz refazem refez refeito refeita refazendo refaça
desfazer: desfaz desfazem desfez desfeito desfeita desfazendo desfaça
ver: vê veem viu vejo vendo visto vista veja vejam
rever: revê reviu revisto revendo reveja
prever: prevê previu previsto prevendo
ler: lê leem leu leio lendo lido lida leia leiam
reler: relê releu relido relendo releia
ter: tem têm teve tenho tendo tido tenha
manter: mantém mantêm manteve mantenho mantendo mantido mantida mantenha
obter: obtém obteve obtido obtendo obtenha
conter: contém conteve contido contendo
pôr: põe põem pôs ponho pondo posto posta ponha
repor: repõe repôs reposto repondo reponha
compor: compõe compôs composto compondo
dispor: dispõe dispôs disposto dispondo
expor: expõe expôs exposto expondo exponha
dar: dá dão deu dou dando dado dada dê
estar: está estão esteve estou estando esteja
poder: pode podem pôde posso podendo possa
saber: sabe sabem soube sei sabendo saiba
querer: quer querem quis quero querendo queira
dizer: diz dizem disse digo dizendo dito diga
trazer: traz trazem trouxe trago trazendo trazido traga
ouvir: ouve ouvem ouviu ouço ouvindo ouvido ouça
pedir: pede pedem pediu peço pedindo pedido peça
medir: mede medem mediu meço medindo medido meça
perder: perde perdem perdeu perco perdendo perdido perca
sair: sai saem saiu saio saindo saído saída saia
cair: cai caem caiu caio caindo caído caia
subir: sobe sobem subiu subo subindo subido suba
consumir: consome consomem consumiu consumo consumindo consumido
sumir: some somem sumiu sumindo sumido
cobrir: cobre cobriu cobrindo coberto coberta
descobrir: descobre descobriu descubro descobrindo descoberto descoberta descubra
abrir: abre abrem abriu abro abrindo aberto aberta abertos abertas abra abram
reabrir: reabre reabriu reabrindo reaberto reaberta
escrever: escreve escrevem escreveu escrevo escrevendo escrito escrita escritos escreva
reescrever: reescreve reescreveu reescrito reescrevendo
descrever: descreve descreveu descrito descrevendo descreva
produzir: produz produzem produziu produzindo produzido
reduzir: reduz reduzem reduziu reduzindo reduzido reduza
traduzir: traduz traduzem traduziu traduzindo traduzido traduza
reproduzir: reproduz reproduziu reproduzindo reproduzido
construir: constrói constroem construiu construindo construído
destruir: destrói destruiu destruindo destruído
seguir: segue seguem seguiu sigo seguindo seguido siga
conseguir: consegue conseguem conseguiu consigo conseguindo conseguido
servir: serve servem serviu sirvo servindo servido
repetir: repete repetem repetiu repito repetindo repetido repita
preferir: prefere preferiu prefiro preferindo preferido
conferir: confere conferem conferiu confiro conferindo conferido confira
transferir: transfere transferem transferiu transfiro transferindo transferido transfira
inserir: insere inserem inseriu insiro inserindo inserido inserida insira
dormir: dorme dormiu durmo dormindo
vir: vem vêm veio venho vindo
ir: vai vão foi vou indo vá
`;
