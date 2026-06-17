import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  getDocs
} from 'firebase/firestore';
import { 
  db, 
  handleFirestoreError,
  OperationType
} from './firebase';
import { Transaction, Staff, CompanyDocument, Supplier, BusinessProfile, UserPreferences } from '../types';

// Specific subscriptions
export function subscribeToTransactions(uid: string, callback: (data: Transaction[]) => void) {
  const q = query(
    collection(db, "transactions"), 
    where("uid", "==", uid)
  );
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
    // Sort client-side to avoid index requirements
    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    callback(items);
  }, (error) => handleFirestoreError(error, OperationType.LIST, "transactions"));
}

export function subscribeToStaff(uid: string, callback: (data: Staff[]) => void) {
  const q = query(collection(db, "staff"), where("uid", "==", uid));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Staff));
    callback(items);
  }, (error) => handleFirestoreError(error, OperationType.LIST, "staff"));
}

export function subscribeToDocuments(uid: string, callback: (data: CompanyDocument[]) => void) {
  const q = query(collection(db, "documents"), where("uid", "==", uid));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CompanyDocument));
    callback(items);
  }, (error) => handleFirestoreError(error, OperationType.LIST, "documents"));
}

export function subscribeToSuppliers(uid: string, callback: (data: Supplier[]) => void) {
  const q = query(collection(db, "suppliers"), where("uid", "==", uid));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier));
    callback(items);
  }, (error) => handleFirestoreError(error, OperationType.LIST, "suppliers"));
}

export function subscribeToProfile(uid: string, callback: (data: BusinessProfile | null) => void) {
  const q = query(collection(db, "profiles"), where("uid", "==", uid));
  return onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      callback(null);
    } else {
      const doc = snapshot.docs[0];
      callback({ id: doc.id, ...doc.data() } as BusinessProfile);
    }
  }, (error) => handleFirestoreError(error, OperationType.LIST, "profiles"));
}

export function subscribeToPreferences(uid: string, callback: (data: UserPreferences | null) => void) {
  const q = query(collection(db, "preferences"), where("uid", "==", uid));
  return onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      callback(null);
    } else {
      const doc = snapshot.docs[0];
      callback({ ...doc.data() } as UserPreferences);
    }
  }, (error) => handleFirestoreError(error, OperationType.LIST, "preferences"));
}

export function subscribeToInvoices(uid: string, callback: (data: any[]) => void) {
  const q = query(
    collection(db, "invoices"), 
    where("uid", "==", uid)
  );
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    // Sort client-side to avoid index requirements
    items.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
    callback(items);
  }, (error) => handleFirestoreError(error, OperationType.LIST, "invoices"));
}

// Write operations
export async function updateProfile(uid: string, data: Partial<BusinessProfile>) {
  try {
    const { id: _, ...sanitizedData } = data as any;
    const q = query(collection(db, "profiles"), where("uid", "==", uid));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      await addDoc(collection(db, "profiles"), { ...sanitizedData, uid });
    } else {
      await updateDoc(doc(db, "profiles", snapshot.docs[0].id), sanitizedData);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, "profiles");
  }
}

export async function updatePreferences(uid: string, data: Partial<UserPreferences>) {
  try {
    const { id: _, ...sanitizedData } = data as any;
    const q = query(collection(db, "preferences"), where("uid", "==", uid));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      await addDoc(collection(db, "preferences"), { ...sanitizedData, uid });
    } else {
      await updateDoc(doc(db, "preferences", snapshot.docs[0].id), sanitizedData);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, "preferences");
  }
}
export async function addTransaction(data: Omit<Transaction, 'id'>) {
  try {
    if (!data.uid) throw new Error("Missing UID in transaction data");
    await addDoc(collection(db, "transactions"), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, "transactions");
  }
}

export async function addStaff(data: Omit<Staff, 'id'>) {
  try {
    if (!data.uid) throw new Error("Missing UID in staff data");
    await addDoc(collection(db, "staff"), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, "staff");
  }
}

export async function addDocument(data: Omit<CompanyDocument, 'id'>) {
  try {
    if (!data.uid) throw new Error("Missing UID in document data");
    await addDoc(collection(db, "documents"), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, "documents");
  }
}

export async function addSupplier(data: Omit<Supplier, 'id'>) {
  try {
    if (!data.uid) throw new Error("Missing UID in supplier data");
    await addDoc(collection(db, "suppliers"), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, "suppliers");
  }
}

export async function addInvoice(data: any) {
  try {
    if (!data.uid) throw new Error("Missing UID in invoice data");
    await addDoc(collection(db, "invoices"), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, "invoices");
  }
}

// Update operations
export async function updateTransaction(id: string, data: Partial<Transaction>) {
  try {
    const { id: _, ...sanitizedData } = data as any;
    await updateDoc(doc(db, "transactions", id), sanitizedData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `transactions/${id}`);
  }
}

export async function updateStaff(id: string, data: Partial<Staff>) {
  try {
    const { id: _, ...sanitizedData } = data as any;
    await updateDoc(doc(db, "staff", id), sanitizedData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `staff/${id}`);
  }
}

export async function updateDocument(id: string, data: Partial<CompanyDocument>) {
  try {
    const { id: _, ...sanitizedData } = data as any;
    await updateDoc(doc(db, "documents", id), sanitizedData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `documents/${id}`);
  }
}

export async function updateSupplier(id: string, data: Partial<Supplier>) {
  try {
    const { id: _, ...sanitizedData } = data as any;
    await updateDoc(doc(db, "suppliers", id), sanitizedData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `suppliers/${id}`);
  }
}

// Delete operations
export async function deleteItem(collectionName: string, id: string) {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}
