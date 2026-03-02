// =============================
// LOGIN PADRÃO DO SISTEMA
// =============================
//
// ADMIN
// usuário: admin
// senha: 123
//
// ALUNO PADRÃO
// matrícula: 2024
// senha: 123
//
// =============================

import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [loginType, setLoginType] = useState(null)

  const [adminUser, setAdminUser] = useState('')
  const [adminPass, setAdminPass] = useState('')

  const [matricula, setMatricula] = useState('')
  const [studentPass, setStudentPass] = useState('')

  const [newName, setNewName] = useState('')
  const [newMatricula, setNewMatricula] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [validationCode, setValidationCode] = useState('')

  const [students, setStudents] = useState([
    {
      name: 'Aluno Teste',
      matricula: '2024',
      password: '123',
      ticket: false,
      used: false,
      code: null,
      date: null,
    },
  ])

  const [currentUser, setCurrentUser] = useState(null)

  // =============================
  // FUNÇÕES DE TEMPO
  // =============================

  function getToday() {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  function isWithinTime() {
    const now = new Date()
    const totalMinutes = now.getHours() * 60 + now.getMinutes()
    const start = 9 * 60 + 25 // 09:25
    const end = 9 * 60 + 40 // 09:40
    return totalMinutes >= start && totalMinutes <= end
  }

  function isValidationTime() {
    const now = new Date()
    const totalMinutes = now.getHours() * 60 + now.getMinutes()
    const start = 9 * 60 + 40 // 09:40
    const end = 9 * 60 + 50 // 09:50
    return totalMinutes >= start && totalMinutes <= end
  }

  function generateCode() {
    return Math.floor(1000 + Math.random() * 9000).toString()
  }

  // =============================
  // LOGIN
  // =============================

  function adminLogin() {
    if (adminUser === 'admin' && adminPass === '123') {
      setScreen('admin')
    } else {
      Alert.alert('Erro', 'Login de admin inválido')
    }
  }

  function studentLogin() {
    const student = students.find(
      (s) => s.matricula === matricula && s.password === studentPass
    )

    if (student) {
      setCurrentUser(student)
      setScreen('student')
    } else {
      Alert.alert('Erro', 'Dados inválidos')
    }
  }

  // =============================
  // GERAR TICKET
  // =============================

  function giveTicket() {
    if (!isWithinTime()) {
      Alert.alert(
        'Fora do horário',
        'Você só pode pegar a ficha entre 09:25 e 09:40.'
      )
      return
    }

    const student = students.find((s) => s.matricula === currentUser.matricula)

    if (student.ticket || student.used) {
      Alert.alert('Aviso', 'Você já utilizou sua ficha hoje!')
      return
    }

    const newCode = generateCode()
    const today = getToday()

    const updated = students.map((s) =>
      s.matricula === currentUser.matricula
        ? {
            ...s,
            ticket: true,
            used: false,
            code: newCode,
            date: today,
          }
        : s
    )

    setStudents(updated)
    setCurrentUser({
      ...student,
      ticket: true,
      used: false,
      code: newCode,
      date: today,
    })
  }

  // =============================
  // VALIDAR TICKET
  // =============================

  function validateTicket() {
    const student = students.find((s) => s.code === validationCode)

    if (!student) {
      Alert.alert('Erro', 'Código inválido')
      return
    }

    if (!isValidationTime()) {
      Alert.alert(
        'Fora do horário',
        'A ficha só pode ser utilizada entre 09:40 e 09:50.'
      )
      return
    }

    if (student.date !== getToday()) {
      Alert.alert('Erro', 'Essa ficha não é de hoje!')
      return
    }

    if (student.used) {
      Alert.alert('Erro', 'Ticket já utilizado')
      return
    }

    const updated = students.map((s) =>
      s.code === validationCode
        ? { ...s, used: true, ticket: false, code: null }
        : s
    )

    setStudents(updated)
    setValidationCode('')
    Alert.alert('Sucesso', 'Ticket validado!')
  }

  // =============================
  // CADASTRAR ALUNO
  // =============================

  function registerStudent() {
    if (!newName || !newMatricula || !newPassword) {
      Alert.alert('Erro', 'Preencha todos os campos')
      return
    }

    const exists = students.find((s) => s.matricula === newMatricula)

    if (exists) {
      Alert.alert('Erro', 'Matrícula já cadastrada')
      return
    }

    const newStudent = {
      name: newName,
      matricula: newMatricula,
      password: newPassword,
      ticket: false,
      used: false,
      code: null,
      date: null,
    }

    setStudents([...students, newStudent])
    setNewName('')
    setNewMatricula('')
    setNewPassword('')

    Alert.alert('Sucesso', 'Aluno cadastrado!')
  }

  // =============================
  // RESETAR FICHAS
  // =============================

  function resetTickets() {
    Alert.alert('Confirmar', 'Deseja resetar todas as fichas?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Resetar',
        onPress: () => {
          const reseted = students.map((s) => ({
            ...s,
            ticket: false,
            used: false,
            code: null,
            date: null,
          }))
          setStudents(reseted)
          Alert.alert('Sucesso', 'Todas as fichas foram resetadas!')
        },
      },
    ])
  }

  function goBack() {
    setScreen('home')
    setLoginType(null)
  }

  function undoLoginSelection() {
    setLoginType(null)
  }

  // =============================
  // TELAS
  // =============================

  if (screen === 'home') {
    return (
      <View style={styles.container}>
        {loginType && (
          <TouchableOpacity style={styles.undoTop} onPress={undoLoginSelection}>
            <Text style={styles.undoText}>↩</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.title}>Sistema de Tickets</Text>

        {!loginType && (
          <>
            <TouchableOpacity
              style={styles.button}
              onPress={() => setLoginType('admin')}
            >
              <Text style={styles.buttonText}>Login Admin</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={() => setLoginType('student')}
            >
              <Text style={styles.buttonText}>Login Aluno</Text>
            </TouchableOpacity>
          </>
        )}

        {loginType === 'admin' && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Usuário"
              placeholderTextColor="#94a3b8"
              value={adminUser}
              onChangeText={setAdminUser}
            />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              value={adminPass}
              onChangeText={setAdminPass}
            />
            <TouchableOpacity style={styles.button} onPress={adminLogin}>
              <Text style={styles.buttonText}>Entrar</Text>
            </TouchableOpacity>
          </>
        )}

        {loginType === 'student' && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Matrícula"
              placeholderTextColor="#94a3b8"
              value={matricula}
              onChangeText={setMatricula}
            />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              value={studentPass}
              onChangeText={setStudentPass}
            />
            <TouchableOpacity style={styles.button} onPress={studentLogin}>
              <Text style={styles.buttonText}>Entrar</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    )
  }

  if (screen === 'student') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Bem-vindo {currentUser.name}</Text>

        {!currentUser.ticket && !currentUser.used && (
          <TouchableOpacity style={styles.button} onPress={giveTicket}>
            <Text style={styles.buttonText}>Gerar Ticket</Text>
          </TouchableOpacity>
        )}

        {currentUser.ticket && (
          <>
            <Text style={styles.code}>Código: {currentUser.code}</Text>
            <Text style={styles.info}>Mostre este código ao administrador</Text>
          </>
        )}

        {currentUser.used && (
          <Text style={styles.used}>Você já utilizou sua ficha hoje.</Text>
        )}

        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <Text style={styles.buttonText}>↩ Voltar</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (screen === 'admin') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Painel Admin</Text>

        <Text style={styles.subtitle}>Validar Ticket</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite o código"
          placeholderTextColor="#94a3b8"
          value={validationCode}
          onChangeText={setValidationCode}
        />
        <TouchableOpacity style={styles.button} onPress={validateTicket}>
          <Text style={styles.buttonText}>Validar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#dc2626' }]}
          onPress={resetTickets}
        >
          <Text style={styles.buttonText}>Resetar Fichas</Text>
        </TouchableOpacity>

        <Text style={styles.subtitle}>Cadastrar Aluno</Text>

        <TextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor="#94a3b8"
          value={newName}
          onChangeText={setNewName}
        />
        <TextInput
          style={styles.input}
          placeholder="Matrícula"
          placeholderTextColor="#94a3b8"
          value={newMatricula}
          onChangeText={setNewMatricula}
        />
        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#94a3b8"
          value={newPassword}
          onChangeText={setNewPassword}
        />

        <TouchableOpacity style={styles.button} onPress={registerStudent}>
          <Text style={styles.buttonText}>Cadastrar</Text>
        </TouchableOpacity>

        <Text style={styles.subtitle}>Alunos que já usaram</Text>

        <FlatList
          data={students.filter((s) => s.used)}
          keyExtractor={(item) => item.matricula}
          renderItem={({ item }) => (
            <Text style={styles.listItem}>
              {item.name} - {item.matricula}
            </Text>
          )}
        />

        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <Text style={styles.buttonText}>↩ Voltar</Text>
        </TouchableOpacity>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#38bdf8',
    marginTop: 20,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    color: '#ffffff',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  backButton: {
    backgroundColor: '#475569',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  undoTop: {
    position: 'absolute',
    top: 50,
    left: 20,
  },
  undoText: {
    fontSize: 28,
    color: '#ffffff',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  code: {
    fontSize: 22,
    color: '#22c55e',
    marginTop: 20,
    textAlign: 'center',
  },
  used: {
    color: '#f87171',
    marginTop: 20,
    textAlign: 'center',
  },
  info: {
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 10,
  },
  listItem: {
    color: '#ffffff',
    paddingVertical: 5,
  },
})
