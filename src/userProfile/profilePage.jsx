import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProfileRequest,
  getUserContracts,
  deleteContract,
  listInvoices
} from "../api/apiRequests";
import ProfileAnalytics from "../charts/ProfileAnalytics";
import InvoiceDetailsModal from "../Modals/InvoiceDetailsModal";
import ContractDetailsModal from "../Modals/ContractDetailsModal";
import ContractEditor from "../Contracts/contractEditor";

export default function ProfilePage() {
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState({
    id: null,
    fullName: "",
    email: "",
    phone: "",
    userType: "",
  });

  const [contracts, setContracts] = useState({
    signed: [],
    drafts: [],
  });

  // eslint-disable-next-line no-unused-vars
  const [analytics, setAnalytics] = useState({
    daily: null,
    financial: null,
    activity: null
  });

  const [userInvoices, setUserInvoices] = useState([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [editingDraft, setEditingDraft] = useState(null);

  useEffect(() => {
    loadAllData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (userProfile?.id) {
      loadUserInvoices();
    }
  }, [userProfile?.id]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadUserProfile(),
        loadUserContracts()
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      const response = await getProfileRequest();
      if (response.success) {
        const profileData = response.data;
        const userTypeMap = {
          client: "مواطن",
          lawyer: "محامي",
          employee: "موظف",
          admin: "مدير النظام",
          user: "مستخدم",
        };

        setUserProfile({
          id: profileData.id,
          fullName: profileData.full_name || profileData.fullName || "مستخدم",
          email: profileData.email || "بريد غير محدد",
          phone: profileData.phone || profileData.phone_number || "غير مضاف",
          userType: userTypeMap[profileData.user_type] || profileData.user_type || "مستخدم",
        });
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const loadUserContracts = async () => {
    try {
      const response = await getUserContracts();
      if (response.success) {
        const allContracts = response.data;

        const signedContracts = allContracts.filter(
          (contract) => contract.status === "signed" || contract.signed === true
        );

        const draftContracts = allContracts.filter(
          (contract) => contract.status === "draft" || contract.is_draft === true
        );

        setContracts({
          signed: signedContracts,
          drafts: draftContracts,
        });
      }
    } catch (error) {
      console.error("Error loading contracts:", error);
    }
  };

  const loadUserInvoices = async () => {
    try {
      const response = await listInvoices();
      if (response.success) {
        setUserInvoices(response.data || []);
      }
    } catch (error) {
      console.error("Error loading invoices:", error);
    }
  };

  const handleDeleteDraft = async (draftId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه المسودة؟")) return;

    try {
      const response = await deleteContract(draftId);
      if (response.success) {
        setContracts((prev) => ({
          ...prev,
          drafts: prev.drafts.filter(d => d.id !== draftId)
        }));
        alert("تم حذف المسودة بنجاح");
      } else {
        alert(`فشل حذف المسودة: ${response.error}`);
      }
    } catch (error) {
      console.error("Error deleting draft:", error);
      alert("فشل في حذف المسودة");
    }
  };

  const handleViewContract = (contract) => {
    setSelectedContract({
      ...contract,
      firstParty: contract.firstParticipent || contract.first_party_name || "",
      secondParty: contract.secondParticipent || contract.second_party_name || "",
      clauses: contract.clauses,
    });
  };

  const handleEditDraft = (draft) => {
    setEditingDraft({
      ...draft,
      clauses: draft.clauses || [],
      firstParticipent: draft.first_party_name || draft.firstParticipent || "",
      secondParticipent: draft.second_party_name || draft.secondParticipent || "",
      cost: draft.cost || 0.00,
      currency: draft.currency || "usd",
      duration: draft.duration || 3,
    });
  };

  if (isLoading) {
    return (
      <div className="profile-container">
        <div className="loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1><i className="fas fa-user-circle"></i> الملف الشخصي</h1>
        <p>إدارة معلومات حسابك وعقودك</p>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          <i className="fas fa-user"></i> المعلومات الشخصية
        </button>
        <button
          className={`tab-btn ${activeTab === "signed" ? "active" : ""}`}
          onClick={() => setActiveTab("signed")}
        >
          <i className="fas fa-check-circle"></i> العقود الموقعة ({contracts.signed.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "drafts" ? "active" : ""}`}
          onClick={() => setActiveTab("drafts")}
        >
          <i className="fas fa-file-alt"></i> المسودات ({contracts.drafts.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "analytics" ? "active" : ""}`}
          onClick={() => setActiveTab("analytics")}
        >
          <i className="fas fa-chart-line"></i> الإحصائيات
        </button>
        <button
          className={`tab-btn ${activeTab === "invoices" ? "active" : ""}`}
          onClick={() => setActiveTab("invoices")}
        >
          <i className="fas fa-file-invoice-dollar"></i> الفواتير ({userInvoices.length})
        </button>
      </div>

      <div className="profile-content">
        {activeTab === "profile" && (
          <div className="profile-info-section">
            <div className="profile-card">
              <div className="profile-avatar">{userProfile.fullName.charAt(0)}</div>
              <div className="profile-details">
                <h2>{userProfile.fullName}</h2>
                <div className="user-type-badge">{userProfile.userType}</div>
                <div className="info-grid">
                  <div className="info-item">
                    <i className="fas fa-envelope"></i>
                    <div>
                      <label>البريد الإلكتروني</label>
                      <p>{userProfile.email}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <i className="fas fa-phone"></i>
                    <div>
                      <label>رقم الهاتف</label>
                      <p>{userProfile.phone}</p>
                    </div>
                  </div>
                </div>
                <div className="profile-actions">
                  <button className="btn btn--secondary" onClick={() => navigate("/change-password")}>
                    <i className="fas fa-key"></i> تغيير كلمة المرور
                  </button>
                  <button className="btn btn--secondary" onClick={() => navigate("/createContract")}>
                    <i className="fas fa-plus"></i> إنشاء عقد جديد
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "signed" && (
          <ContractsSection contracts={contracts.signed} type="signed" onView={handleViewContract} />
        )}
        {activeTab === "drafts" && (
          <ContractsSection contracts={contracts.drafts} type="drafts" onEdit={handleEditDraft} onDelete={handleDeleteDraft} />
        )}

        {activeTab === "analytics" && (
          <div className="analytics-section">
            <ProfileAnalytics daily={analytics.daily} financial={analytics.financial} activity={analytics.activity} />
          </div>
        )}

        {activeTab === "invoices" && (
          <div className="profile-invoices">
            <div className="invoices-header">
              <h2><i className="fas fa-file-invoice-dollar"></i> فواتيري</h2>
              <span className="invoices-count">{userInvoices.length} فاتورة</span>
            </div>

            {userInvoices.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-file-invoice"></i>
                <p>لا توجد فواتير</p>
              </div>
            ) : (
              <div className="invoices-grid">
                {userInvoices.map((invoice) => (
                  <div key={invoice.id} className="invoice-card">
                    <div className="invoice-top">
                      <span className="invoice-id"># {invoice.id}</span>
                      <span className={`invoice-status ${invoice.status}`}>
                        {invoice.status === "pending" ? "قيد الانتظار" : "مدفوعة"}
                      </span>
                    </div>

                    <div className="invoice-body">
                      <div className="invoice-row">
                        <span>العقد</span>
                        <strong>{invoice.contract_id}</strong>
                      </div>
                      <div className="invoice-row">
                        <span>المبلغ</span>
                        <strong>{invoice.amount} USD</strong>
                      </div>
                      <div className="invoice-row">
                        <span>التاريخ</span>
                        <strong>
                          {new Date(invoice.created_at).toLocaleDateString("ar-SA")}
                        </strong>
                      </div>
                    </div>

                    <div className="invoice-actions">
                      {invoice.status === "pending" && (
                        <button
                          className="btn btn--success btn--sm"
                          onClick={() => navigate("/checkout", { state: { invoice } })}
                        >
                          <i className="fas fa-credit-card"></i> دفع الآن
                        </button>
                      )}

                      <button
                        className="btn btn--secondary btn--sm"
                        onClick={() => setSelectedInvoice(invoice)}
                      >
                        <i className="fas fa-eye"></i> التفاصيل
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {editingDraft && (
        <div className="modal-overlay" onClick={() => setEditingDraft(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <ContractEditor template={editingDraft} />
            <button className="modal-close" onClick={() => setEditingDraft(null)}>×</button>
          </div>
        </div>
      )}

      <ContractDetailsModal
        open={!!selectedContract}
        contract={selectedContract}
        onClose={() => setSelectedContract(null)}
      />

      <InvoiceDetailsModal
        open={!!selectedInvoice}
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}

function ContractsSection({ contracts, type, onView, onEdit, onDelete }) {
  if (!contracts || contracts.length === 0) {
    return (
      <div className="contracts-section">
        <div className="empty-state">
          <i className={`fas ${type === "signed" ? "fa-file-signature" : "fa-file-alt"}`}></i>
          <h3>{type === "signed" ? "لا توجد عقود موقعة بعد" : "لا توجد مسودات"}</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="contracts-section">
      <div className="contracts-grid">
        {contracts.map((contract) => (
          <div key={contract.id} className={`contract-card ${type}`}>
            <div className="contract-header">
              <h3>{contract.title || contract.contract_title || "عقد بدون عنوان"}</h3>
            </div>
            <div className="contract-details">
              <p><i className="fas fa-coins"></i> {contract.value || contract.contract_value || 0} {contract.currency || "SYP"}</p>
              {contract.created_at && (
                <p><i className="fas fa-calendar"></i> {new Date(contract.created_at).toLocaleDateString("ar-EG")}</p>
              )}
            </div>
            <div className="contract-actions">
              {onView && <button className="btn btn--sm btn--secondary" onClick={() => onView(contract)}><i className="fas fa-eye"></i> عرض</button>}
              {type === "drafts" && onEdit && <button className="btn btn--sm btn--secondary" onClick={() => onEdit(contract)}><i className="fas fa-edit"></i> تعديل</button>}
              {type === "drafts" && onDelete && <button className="btn btn--sm btn--danger" onClick={() => onDelete(contract.id)}><i className="fas fa-trash"></i> حذف</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}