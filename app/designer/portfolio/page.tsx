"use client";

import { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/lib/supabase";

export default function PortfolioManagementPage() {
  const { profile, loading: profileLoading } = useUserProfile();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [designerId, setDesignerId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingItem, setEditingItem] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const fetchPortfolios = async (dId: string) => {
    const { data } = await supabase
      .from('portfolios')
      .select('*')
      .eq('designer_id', dId)
      .order('created_at', { ascending: false });
    
    if (data) setItems(data);
  };

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: designer } = await supabase
        .from('designers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (designer) {
        setDesignerId(designer.id);
        await fetchPortfolios(designer.id);
      }
      setLoading(false);
    };
    init();
  }, []);

  const removeItem = async (id: string) => {
    if (!confirm('Yakin ingin menghapus portfolio ini?')) return;
    
    // Opt: delete image from storage if we have the file path
    const { error } = await supabase.from('portfolios').delete().eq('id', id);
    if (!error && designerId) {
      await fetchPortfolios(designerId);
    } else if (error) {
      console.error(error);
      alert('Gagal menghapus portfolio');
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (!designerId) return;

    setUploading(true);
    try {
      // 1. Upload to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `${designerId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('portfolios')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('portfolios')
        .getPublicUrl(filePath);

      // 2. Insert into database
      const title = file.name.split('.')[0] || "Untitled Portfolio";
      const category = "Uncategorized";

      const { error: insertError } = await supabase
        .from('portfolios')
        .insert({
          designer_id: designerId,
          title: title,
          category: category,
          image_url: publicUrlData.publicUrl
        });

      if (insertError) throw insertError;

      // 3. Refresh list
      await fetchPortfolios(designerId);

    } catch (err) {
      console.error(err);
      alert('Gagal mengupload portfolio.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = ""; // Reset input
      }
    }
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setEditTitle(item.title || "");
    setEditCategory(item.category || "");
    setEditFile(null);
  };

  const handleSaveEdit = async () => {
    if (!editingItem || !designerId) return;
    setSavingEdit(true);

    try {
      let imageUrl = editingItem.image_url;

      // If there's a new file, upload it and get the new URL
      if (editFile) {
        const fileExt = editFile.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
        const filePath = `${designerId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('portfolios')
          .upload(filePath, editFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('portfolios')
          .getPublicUrl(filePath);
        
        imageUrl = publicUrlData.publicUrl;

        // Attempt to delete old file if it exists and we can parse its path
        if (editingItem.image_url) {
          try {
             const parts = editingItem.image_url.split('/portfolios/public/portfolios/');
             if (parts.length > 1) {
                const oldPath = parts[1];
                await supabase.storage.from('portfolios').remove([oldPath]);
             }
          } catch (e) {
             console.error("Failed to delete old image:", e);
          }
        }
      }

      // Update metadata
      const { error: updateError } = await supabase
        .from('portfolios')
        .update({
          title: editTitle,
          category: editCategory,
          image_url: imageUrl
        })
        .eq('id', editingItem.id);

      if (updateError) throw updateError;

      alert('Berhasil memperbarui portfolio!');
      setEditingItem(null);
      await fetchPortfolios(designerId);

    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan perubahan portfolio.');
    } finally {
      setSavingEdit(false);
    }
  };

  if (profileLoading) return null;

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "designer"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Portfolio Saya</h1>
            <p className="dash-subtitle">Kelola dan tambah karya terbaikmu.</p>
          </div>
          <button className="btn-sm btn-sm-primary" onClick={handleFileSelect} disabled={uploading || !designerId}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            {uploading ? "Mengupload..." : "Tambah Karya"}
          </button>
        </div>

        {/* Upload area */}
        <div className="upload-area" style={{ marginBottom: 28, cursor: (uploading || !designerId) ? "not-allowed" : "pointer" }} onClick={!uploading && designerId ? handleFileSelect : undefined}>
          <input
            type="file"
            hidden
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
          />
          <div style={{ fontSize: 36, marginBottom: 8 }}>🖼️</div>
          <div style={{ fontWeight: 700, color: "var(--dark)", marginBottom: 6 }}>Upload Karya Baru</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>
            Drag & drop atau klik untuk upload. PNG, JPG. Maks 10MB.
          </div>
          <button className="btn-sm btn-sm-primary" disabled={uploading || !designerId}>
            {uploading ? "Mengupload..." : "Pilih File"}
          </button>
        </div>

        <div className="section-header">
          <h2 className="section-heading">Karya Kamu ({items.length})</h2>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Terlihat di profil publik</span>
        </div>

        {loading ? (
          <div style={{ padding: "20px 0", color: "var(--muted)" }}>Memuat portfolio...</div>
        ) : (
          <div className="portfolio-grid">
            {items.map((item) => (
              <div key={item.id} className="portfolio-item" style={{ position: "relative" }}>
                <div className="portfolio-img" style={{ 
                    backgroundImage: item.image_url ? `url(${item.image_url})` : 'none', 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 32
                }}>
                  {!item.image_url && "🖼️"}
                </div>
                <div className="portfolio-info">
                  <div className="portfolio-title">{item.title}</div>
                  <div className="portfolio-cat">{item.category || "Uncategorized"}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button className="btn-sm btn-sm-outline" style={{ fontSize: 12, flex: 1 }} onClick={() => openEditModal(item)}>Edit</button>
                    <button
                      className="btn-sm btn-sm-outline"
                      style={{ fontSize: 12, color: "#C0392B", borderColor: "#FFB3B3", flex: 1 }}
                      onClick={() => removeItem(item.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Add new card */}
            <div
              className="portfolio-item"
              style={{ cursor: (uploading || !designerId) ? "not-allowed" : "pointer", border: "2px dashed #EDE0D8", boxShadow: "none" }}
              onClick={!uploading && designerId ? handleFileSelect : undefined}
            >
              <div
                className="portfolio-img"
                style={{ background: "transparent", fontSize: 32, color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                +
              </div>
              <div className="portfolio-info" style={{ textAlign: "center" }}>
                <div className="portfolio-title" style={{ color: "var(--muted)" }}>Tambah Karya</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {editingItem && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ background: "#fff", padding: 32, borderRadius: 16, width: 400, maxWidth: "90%" }}>
            <h2 style={{ margin: "0 0 24px 0", fontSize: 20 }}>Edit Portfolio</h2>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: "bold", color: "var(--dark)" }}>Judul Portfolio</label>
              <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 8 }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: "bold", color: "var(--dark)" }}>Kategori</label>
              <input type="text" value={editCategory} onChange={(e) => setEditCategory(e.target.value)} style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 8 }} />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: "bold", color: "var(--dark)" }}>Ganti Gambar (Opsional)</label>
              <input type="file" accept="image/*" onChange={(e) => setEditFile(e.target.files?.[0] || null)} style={{ width: "100%" }} />
              {editFile && <div style={{ fontSize: 12, color: "var(--primary)", marginTop: 4 }}>File baru terpilih: {editFile.name}</div>}
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setEditingItem(null)} style={{ flex: 1, padding: "10px", background: "#f4f4f5", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold", color: "#52525b" }}>Batal</button>
              <button onClick={handleSaveEdit} disabled={savingEdit} style={{ flex: 1, padding: "10px", background: "var(--primary)", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold", color: "#fff" }}>
                {savingEdit ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
