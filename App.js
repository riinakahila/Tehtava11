import { useState, useEffect } from 'react';
import { Button, StyleSheet, Text, TextInput, View, FlatList } from 'react-native';
import * as SQLite from 'expo-sqlite';

export default function App() {

  const [product, setProduct] = useState('')
  const [amount, setAmount] = useState('')
  const [items, setItems] = useState([])

  const db = SQLite.openDatabaseSync('itemsdb');

  const initialize = async () => {
    try {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY NOT NULL, product TEXT, amount TEXT);
      `);
       await updateList();
    } catch (error) {
      console.error('Could not open database', error);
    }
  };

  useEffect(() => { initialize() }, []);

  const saveItem = async () => {
    try {
      await db.runAsync('INSERT INTO items (product, amount) VALUES (?,?)',[product, amount])
      setProduct('');
      setAmount('');
      } catch (error) {
      console.error('Could not add item', error);
    }
  };

  const updateList = async () => {
    try {
      const list = await db.getAllAsync('SELECT * from items');
      setItems(list);
    } catch (error) {
      console.error('Could not get items', error);
    }
  };
  const deleteItem = async (id) => {
    try {
      await db.runAsync('DELETE FROM items WHERE id=?', [id]);
      await updateList();
    }
    catch (error) {
      console.error('Could not delete item', error);
    }
  };


  return (
    <View style={styles.container}>
      <TextInput style={styles.textInput} placeholder='Product'
      onChangeText={product=>setProduct(product)}
      value={product} 
      />
      <TextInput style={styles.textInput} placeholder='Amount'
      onChangeText={amount=>setAmount(amount)}
      value={amount}
      />
      <Button onPress={saveItem} title="Save" />
      <View>
        <Text>Shopping list:</Text>
        <FlatList
          keyExtractor={item => item.id.toString()}
          data={items}
          renderItem={({ item }) => (
          <View>
          <Text>{item.product}</Text>
          <Text>{item.amount} </Text>
          <Text style={{ color: '#ff0000' }} onPress={() => deleteItem(item.id)}>Bought</Text>
          </View>
        )}
      />
    </View>
  </View>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 70,
  },
  textInput: {
    borderColor: '#D3D3D3',
    borderWidth: 1,
    marginBottom: 10,
    marginTop: 40,
    paddingHorizontal: 10,
    paddingVertical: 10,
    width: '70%',
  }
});
