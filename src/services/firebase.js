import app from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import "firebase/storage";
import "firebase/database";
import firebaseConfig from "./config";

class Firebase {
  constructor() {
    app.initializeApp(firebaseConfig);

    this.storage = app.storage();
    this.db = app.firestore();
    try {
      this.rtdb = app.database();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('RTDB init failed:', err);
      throw err;
    }
    this.auth = app.auth();
  }

  // AUTH ACTIONS ------------

  createAccount = (email, password) =>
    this.auth.createUserWithEmailAndPassword(email, password);

  signIn = (email, password) =>
    this.auth.signInWithEmailAndPassword(email, password);

  signInWithGoogle = () =>
    this.auth.signInWithPopup(new app.auth.GoogleAuthProvider());

  signInWithFacebook = () =>
    this.auth.signInWithPopup(new app.auth.FacebookAuthProvider());

  signInWithGithub = () =>
    this.auth.signInWithPopup(new app.auth.GithubAuthProvider());

  signOut = () => this.auth.signOut();

  passwordReset = (email) => this.auth.sendPasswordResetEmail(email);

  addUser = (id, user) => this.db.collection("users").doc(id).set(user);

  getUser = (id) => this.db.collection("users").doc(id).get();

  passwordUpdate = (password) => this.auth.currentUser.updatePassword(password);

  changePassword = (currentPassword, newPassword) =>
    new Promise((resolve, reject) => {
      this.reauthenticate(currentPassword)
        .then(() => {
          const user = this.auth.currentUser;
          user
            .updatePassword(newPassword)
            .then(() => {
              resolve("Password updated successfully!");
            })
            .catch((error) => reject(error));
        })
        .catch((error) => reject(error));
    });

  reauthenticate = (currentPassword) => {
    const user = this.auth.currentUser;
    const cred = app.auth.EmailAuthProvider.credential(
      user.email,
      currentPassword
    );

    return user.reauthenticateWithCredential(cred);
  };

  updateEmail = (currentPassword, newEmail) =>
    new Promise((resolve, reject) => {
      this.reauthenticate(currentPassword)
        .then(() => {
          const user = this.auth.currentUser;
          user
            .updateEmail(newEmail)
            .then(() => {
              resolve("Email Successfully updated");
            })
            .catch((error) => reject(error));
        })
        .catch((error) => reject(error));
    });

  updateProfile = (id, updates) =>
    this.db.collection("users").doc(id).update(updates);

  onAuthStateChanged = () =>
    new Promise((resolve, reject) => {
      this.auth.onAuthStateChanged((user) => {
        if (user) {
          resolve(user);
        } else {
          reject(new Error("Auth State Changed failed"));
        }
      });
    });

  saveBasketItems = (items, userId) =>
    this.db.collection("users").doc(userId).update({ basket: items });

  setAuthPersistence = () =>
    this.auth.setPersistence(app.auth.Auth.Persistence.LOCAL);

  // // PRODUCT ACTIONS --------------

  getSampleProducts = () => [
    {
      id: 'sample1',
      name: 'Salt Maalat',
      brand: 'Salt Maalat',
      price: 10,
      maxQuantity: 100,
      description: 'Delicious salt maalat',
      keywords: ['salt', 'maalat'],
      sizes: [1, 2, 3],
      image: '/salt-image-1.png',
      imageCollection: [{ id: 'img1', url: '/salt-image-1.png' }],
      isFeatured: true,
      isRecommended: true,
      availableColors: ['Red', 'Blue'],
      name_lower: 'salt maalat',
      dateAdded: Date.now(),
      quantity: 1
    },
    {
      id: 'sample2',
      name: 'Betsin Maalat',
      brand: 'Betsin Maalat',
      price: 15,
      maxQuantity: 50,
      description: 'Tasty betsin maalat',
      keywords: ['betsin', 'maalat'],
      sizes: [1, 2],
      image: '/salt-image-2.png',
      imageCollection: [{ id: 'img2', url: '/salt-image-2.png' }],
      isFeatured: false,
      isRecommended: true,
      availableColors: ['Green'],
      name_lower: 'betsin maalat',
      dateAdded: Date.now(),
      quantity: 1
    },
    {
      id: 'sample3',
      name: 'Sexbomb',
      brand: 'Sexbomb',
      price: 20,
      maxQuantity: 30,
      description: 'Spicy sexbomb',
      keywords: ['sexbomb', 'spicy'],
      sizes: [1],
      image: '/salt-image-3.png',
      imageCollection: [{ id: 'img3', url: '/salt-image-3.png' }],
      isFeatured: true,
      isRecommended: false,
      availableColors: ['Yellow'],
      name_lower: 'sexbomb',
      dateAdded: Date.now(),
      quantity: 1
    }
  ];

  getSingleProduct = (id) => this.db.collection("products").doc(id).get();

  getProducts = (lastRefKey) => {
    let didTimeout = false;

    return new Promise((resolve, reject) => {
      (async () => {
        if (lastRefKey) {
          try {
            const query = this.db
              .collection("products")
              .orderBy(app.firestore.FieldPath.documentId())
              .startAfter(lastRefKey)
              .limit(12);

            const snapshot = await query.get();
            const products = [];
            snapshot.forEach((doc) =>
              products.push({ id: doc.id, ...doc.data() })
            );
            const lastKey = snapshot.docs[snapshot.docs.length - 1];

            resolve({ products: products.length > 0 ? products : this.getSampleProducts(), lastKey });
          } catch (e) {
            reject(e?.message || ":( Failed to fetch products.");
          }
        } else {
          const timeout = setTimeout(() => {
            didTimeout = true;
            reject(new Error("Request timeout, please try again"));
          }, 15000);

          try {
            const totalQuery = await this.db.collection("products").get();
            const total = totalQuery.docs.length;
            const query = this.db
              .collection("products")
              .orderBy(app.firestore.FieldPath.documentId())
              .limit(12);
            const snapshot = await query.get();

            clearTimeout(timeout);
            if (!didTimeout) {
              const products = [];
              snapshot.forEach((doc) =>
                products.push({ id: doc.id, ...doc.data() })
              );
              const lastKey = snapshot.docs[snapshot.docs.length - 1];

              resolve({ products: products.length > 0 ? products : this.getSampleProducts(), lastKey, total: total > 0 ? total : this.getSampleProducts().length });
            }
          } catch (e) {
            if (didTimeout) return;
            reject(e?.message || ":( Failed to fetch products.");
          }
        }
      })();
    });
  };

  searchProducts = (searchKey) => {
    let didTimeout = false;

    return new Promise((resolve, reject) => {
      (async () => {
        const productsRef = this.db.collection("products");

        const timeout = setTimeout(() => {
          didTimeout = true;
          reject(new Error("Request timeout, please try again"));
        }, 15000);

        try {
          const searchedNameRef = productsRef
            .orderBy("name_lower")
            .where("name_lower", ">=", searchKey)
            .where("name_lower", "<=", `${searchKey}\uf8ff`)
            .limit(12);
          const searchedKeywordsRef = productsRef
            .orderBy("dateAdded", "desc")
            .where("keywords", "array-contains-any", searchKey.split(" "))
            .limit(12);

          // const totalResult = await totalQueryRef.get();
          const nameSnaps = await searchedNameRef.get();
          const keywordsSnaps = await searchedKeywordsRef.get();
          // const total = totalResult.docs.length;

          clearTimeout(timeout);
          if (!didTimeout) {
            const searchedNameProducts = [];
            const searchedKeywordsProducts = [];
            let lastKey = null;

            if (!nameSnaps.empty) {
              nameSnaps.forEach((doc) => {
                searchedNameProducts.push({ id: doc.id, ...doc.data() });
              });
              lastKey = nameSnaps.docs[nameSnaps.docs.length - 1];
            }

            if (!keywordsSnaps.empty) {
              keywordsSnaps.forEach((doc) => {
                searchedKeywordsProducts.push({ id: doc.id, ...doc.data() });
              });
            }

            // MERGE PRODUCTS
            const mergedProducts = [
              ...searchedNameProducts,
              ...searchedKeywordsProducts,
            ];
            const hash = {};

            mergedProducts.forEach((product) => {
              hash[product.id] = product;
            });

            const firestoreProducts = Object.values(hash);

            // If no products from Firestore, use filtered sample products
            const products = firestoreProducts.length > 0 ? firestoreProducts : this.getSampleProducts().filter(product =>
              product.name_lower.includes(searchKey.toLowerCase()) ||
              product.keywords.some(keyword => keyword.toLowerCase().includes(searchKey.toLowerCase()))
            );

            resolve({ products, lastKey });
          }
        } catch (e) {
          if (didTimeout) return;
          reject(e);
        }
      })();
    });
  };

  getFeaturedProducts = async (itemsCount = 12) => {
    const docs = await this.db
      .collection("products")
      .where("isFeatured", "==", true)
      .limit(itemsCount)
      .get();

    if (docs.empty) {
      // Return sample featured products
      const samples = this.getSampleProducts().filter(p => p.isFeatured);
      return {
        empty: false,
        forEach: (cb) => samples.forEach(s => cb({ ref: { id: s.id }, data: () => s }))
      };
    }
    return docs;
  };

  getRecommendedProducts = async (itemsCount = 12) => {
    const docs = await this.db
      .collection("products")
      .where("isRecommended", "==", true)
      .limit(itemsCount)
      .get();

    if (docs.empty) {
      // Return sample recommended products
      const samples = this.getSampleProducts().filter(p => p.isRecommended);
      return {
        empty: false,
        forEach: (cb) => samples.forEach(s => cb({ ref: { id: s.id }, data: () => s }))
      };
    }
    return docs;
  };

  addProduct = (id, product) =>
    this.db.collection("products").doc(id).set(product);

  generateKey = () => this.db.collection("products").doc().id;

  storeImage = async (id, folder, imageFile) => {
    const snapshot = await this.storage.ref(folder).child(id).put(imageFile);
    const downloadURL = await snapshot.ref.getDownloadURL();

    return downloadURL;
  };

  deleteImage = (id) => this.storage.ref("products").child(id).delete();

  editProduct = (id, updates) =>
    this.db.collection("products").doc(id).update(updates);

  removeProduct = (id) => this.db.collection("products").doc(id).delete();

  // Realtime Database (RTDB) helper methods -----------------
  getRTRef = (path) => this.rtdb.ref(path);

  getRTData = (path) =>
    this.rtdb
      .ref(path)
      .once("value")
      .then((snap) => snap.val());

  setRTData = (path, data) => this.rtdb.ref(path).set(data);

  pushRTData = (path, data) => this.rtdb.ref(path).push(data);

  onRTValue = (path, callback) =>
    this.rtdb.ref(path).on("value", (snap) => callback(snap.val()));

  offRTValue = (path, callback) => this.rtdb.ref(path).off("value", callback);
}

const firebaseInstance = new Firebase();

export default firebaseInstance;
