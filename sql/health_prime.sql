DROP DATABASE IF EXISTS health_prime;
CREATE DATABASE health_prime CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE health_prime;

CREATE TABLE especialidades (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE pacientes (id INT AUTO_INCREMENT PRIMARY KEY,nome VARCHAR(120) NOT NULL,cpf VARCHAR(14) UNIQUE,data_nascimento DATE,telefone VARCHAR(20),email VARCHAR(120),criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE medicos (id INT AUTO_INCREMENT PRIMARY KEY,nome VARCHAR(120) NOT NULL,crm VARCHAR(30) NOT NULL UNIQUE,especialidade_id INT,telefone VARCHAR(20),email VARCHAR(120),FOREIGN KEY(especialidade_id) REFERENCES especialidades(id));
CREATE TABLE consultas (id INT AUTO_INCREMENT PRIMARY KEY,paciente_id INT NOT NULL,medico_id INT NOT NULL,data_hora DATETIME NOT NULL,status ENUM('Agendada','Confirmada','Concluída','Cancelada') DEFAULT 'Agendada',observacoes TEXT,FOREIGN KEY(paciente_id) REFERENCES pacientes(id),FOREIGN KEY(medico_id) REFERENCES medicos(id));
CREATE TABLE prontuarios (id INT AUTO_INCREMENT PRIMARY KEY,consulta_id INT NOT NULL UNIQUE,diagnostico TEXT,observacoes TEXT,criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(consulta_id) REFERENCES consultas(id));
CREATE TABLE prescricoes (id INT AUTO_INCREMENT PRIMARY KEY,prontuario_id INT NOT NULL,medicamento VARCHAR(140) NOT NULL,dosagem VARCHAR(100),instrucoes TEXT,FOREIGN KEY(prontuario_id) REFERENCES prontuarios(id));

INSERT INTO especialidades(nome) VALUES ('Cardiologia'),('Clínica Geral'),('Pediatria'),('Ortopedia'),('Dermatologia');
INSERT INTO pacientes(nome,cpf,data_nascimento,telefone,email) VALUES
('Marina Costa','111.222.333-44','1993-05-14','(84) 99911-2200','marina@example.com'),
('João Almeida','222.333.444-55','1985-09-02','(84) 99822-3300','joao@example.com'),
('Lívia Santos','333.444.555-66','2001-11-21','(84) 99733-4400','livia@example.com'),
('Carlos Henrique','444.555.666-77','1977-03-08','(84) 99644-5500','carlos@example.com');
INSERT INTO medicos(nome,crm,especialidade_id,telefone,email) VALUES
('Dra. Helena Martins','CRM-RN 10234',1,'(84) 99100-1001','helena@healthprime.demo'),
('Dr. Rafael Lima','CRM-RN 11880',2,'(84) 99100-1002','rafael@healthprime.demo'),
('Dra. Camila Rocha','CRM-RN 12451',3,'(84) 99100-1003','camila@healthprime.demo'),
('Dr. Lucas Freire','CRM-RN 13009',4,'(84) 99100-1004','lucas@healthprime.demo');
INSERT INTO consultas(paciente_id,medico_id,data_hora,status,observacoes) VALUES
(1,1,DATE_ADD(NOW(), INTERVAL 2 HOUR),'Confirmada','Retorno cardiológico'),
(2,2,DATE_ADD(NOW(), INTERVAL 5 HOUR),'Agendada','Consulta de rotina'),
(3,3,DATE_ADD(NOW(), INTERVAL 1 DAY),'Confirmada','Avaliação clínica'),
(4,4,DATE_ADD(NOW(), INTERVAL 2 DAY),'Agendada','Dor no joelho');
