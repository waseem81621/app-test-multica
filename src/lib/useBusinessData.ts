import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { 
  subscribeToTransactions, 
  subscribeToStaff, 
  subscribeToDocuments, 
  subscribeToSuppliers,
  subscribeToProfile,
  subscribeToPreferences,
  subscribeToInvoices
} from './firestoreService';
import { Transaction, Staff, CompanyDocument, Supplier, BusinessProfile, UserPreferences } from '../types';

export function useBusinessData() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [documents, setDocuments] = useState<CompanyDocument[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    let readyCount = 0;
    const totalSubs = 7;

    const checkReady = () => {
      readyCount++;
      if (readyCount >= totalSubs) {
        setLoading(false);
      }
    };

    const unsubTransactions = subscribeToTransactions(user.uid, (data) => {
      setTransactions(data);
      checkReady();
    });
    const unsubStaff = subscribeToStaff(user.uid, (data) => {
      setStaff(data);
      checkReady();
    });
    const unsubDocuments = subscribeToDocuments(user.uid, (data) => {
      setDocuments(data);
      checkReady();
    });
    const unsubSuppliers = subscribeToSuppliers(user.uid, (data) => {
      setSuppliers(data);
      checkReady();
    });
    const unsubProfile = subscribeToProfile(user.uid, (data) => {
      setProfile(data);
      checkReady();
    });
    const unsubPreferences = subscribeToPreferences(user.uid, (data) => {
      setPreferences(data);
      checkReady();
    });
    const unsubInvoices = subscribeToInvoices(user.uid, (data) => {
      setInvoices(data);
      checkReady();
    });

    // Fallback to stop loading if something hangs
    const timeout = setTimeout(() => setLoading(false), 5000);

    return () => {
      clearTimeout(timeout);
      unsubTransactions();
      unsubStaff();
      unsubDocuments();
      unsubSuppliers();
      unsubProfile();
      unsubPreferences();
      unsubInvoices();
    };
  }, [user]);

  const moneyIn = transactions
    .filter(t => t.type === 'IN')
    .reduce((sum, t) => sum + t.amount, 0);

  const moneyOut = transactions
    .filter(t => t.type === 'OUT')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = moneyIn - moneyOut;

  return {
    transactions,
    staff,
    documents,
    suppliers,
    profile,
    preferences,
    invoices,
    moneyIn,
    moneyOut,
    netProfit,
    loading
  };
}
