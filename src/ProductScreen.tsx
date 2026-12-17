import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
} from '@react-native-firebase/firestore';
import { getAuth, signInAnonymously } from '@react-native-firebase/auth';

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  stock: number;
};

const CATEGORIES = [
  'All',
  'Electronics',
  'Homes',
  'Sports',
  'Travel',
  'Books',
  'Fashion',
];
const ensureAnonymousSignIn = async (): Promise<string> => {
  const auth = getAuth();
  if (auth.currentUser) {
    return auth.currentUser.uid;
  } else {
    try {
      const ano = await signInAnonymously(auth);
      return ano.user.uid;
    } catch (error: any) {
      throw Error(error);
    }
  }
};
const ProductScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [addProduct, setAddProduct] = useState<Product | null>(null);
  const [uid, setUid] = useState<string>();
  const db = getFirestore();

  // useEffect(() => {
  //   const getAuth = async () => {
  //     const uidUser = await ensureAnonymousSignIn();
  //     setUid(uidUser);
  //   };
  //   getAuth();
  // });

  // useEffect(() => {
  //   if (!uid) {
  //     return;
  //   }
  //   const unsubscribe = onSnapshot(
  //     collection(db, uid, 'products'),
  //     querySnapshot => {
  //       const item: Product[] = querySnapshot.docs.map(doc => ({
  //         id: doc.id,
  //         name: doc.data().name,
  //         category: doc.data().category,
  //         price: doc.data().price,
  //         image: doc.data().image,
  //         stock: doc.data().stock,
  //       }));
  //       setProducts(item);
  //     },
  //   );
  //   return () => unsubscribe();
  // });

  //   const
  const handleSubmitProduct = async () => {
    if (!uid) {
      return;
    }
    if (editingProduct) {
      setDoc(doc(collection(db, uid, 'products'), editingProduct.id), {
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price,
        imge: editingProduct.image,
        stock: editingProduct.stock,
      });
    } else if (addProduct) {
      addDoc(collection(db, uid, 'products'), {
        name: addProduct.name,
        category: addProduct.category,
        price: addProduct.price,
        image: addProduct.image,
        stock: addProduct.stock,
      });
    }
  };

  const displayedProducts = products.filter(item => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sizeData = async() : Promise<number> => {
    return fetch('https://files.eiu.io.vn/products_exam_1000.json')
    .then(response => response.json())
    .then(json => {
      return json.length;
    })
    .catch(error => {
      console.error(error);
    });
  }
  const handleDeletePress = async (product: Product) => {
    console.log('Delete product:', product.id);
    await deleteDoc(doc(db, 'products', product.id));
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item.image }}
        style={styles.productImage}
        resizeMode="cover"
      />

      <View style={styles.cardContent}>
        <Text style={styles.productName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.productCategory}>{item.category}</Text>
        <Text style={styles.productPrice}>
          {item.price.toLocaleString('vi-VN')} đ
        </Text>
        <Text style={styles.productQuantity}>Stock: {item.stock}</Text>

        <View style={styles.actionRow}>
          {/* <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => handleEditPress(item)}
          >
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity> */}

          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDeletePress(item)}
          >
            <Text style={styles.actionBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View>
        <Text>
          Fetch JSON
        </Text>
        <Text>
          Total: {sizeData()}
        </Text>
      </View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Product Manager</Text>
      </View>

      

      <View style={styles.filterRow}>
        {CATEGORIES.map(category => {
          const isActive = selectedCategory === category;
          return (
            <TouchableOpacity
              key={category}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isActive && styles.filterChipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Product List */}
      <FlatList
        data={displayedProducts}
        keyExtractor={item => item.id}
        renderItem={renderProductItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No products</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  addBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#2563EB',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  productImage: {
    width: 90,
    height: 90,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  productCategory: {
    fontSize: 13,
    color: '#6B7280',
  },
  productPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
  productQuantity: {
    fontSize: 13,
    color: '#374151',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  editBtn: {
    backgroundColor: '#F59E0B',
  },
  deleteBtn: {
    backgroundColor: '#EF4444',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
});

export default ProductScreen;
