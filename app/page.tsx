"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Search, Trash2, X, ImagePlus, Maximize2, Edit2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ImageData {
  id: string
  url: string
  name: string
}

interface CardData {
  id: string
  name: string
  images: ImageData[]
}

const STORAGE_KEY = "image-card-gallery-data"

export default function Home() {
  const [cards, setCards] = useState<CardData[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddCardOpen, setIsAddCardOpen] = useState(false)
  const [newCardName, setNewCardName] = useState("")
  const [zoomedCardId, setZoomedCardId] = useState<string | null>(null)
  const [zoomedImage, setZoomedImage] = useState<string | null>(null)
  const [isPasting, setIsPasting] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [editingCardId, setEditingCardId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY)
    console.log("Loading from localStorage:", savedData)
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData)
        console.log("Parsed data:", parsedData)
        setCards(parsedData)
      } catch (error) {
        console.error("Failed to load data from localStorage:", error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save data to localStorage whenever cards change (skip first render)
  useEffect(() => {
    if (isLoaded) {
      console.log("Saving to localStorage, cards:", cards)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
    }
  }, [cards, isLoaded])

  // Filter cards based on search query
  const filteredCards = cards.filter((card) =>
    card.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Get zoomed card data
  const zoomedCard = cards.find((card) => card.id === zoomedCardId)

  // Add new card
  const handleAddCard = () => {
    if (newCardName.trim()) {
      const newCard: CardData = {
        id: Date.now().toString(),
        name: newCardName,
        images: [],
      }
      setCards([...cards, newCard])
      setNewCardName("")
      setIsAddCardOpen(false)
    }
  }

  // Handle card click to zoom
  const handleCardClick = (cardId: string) => {
    setZoomedCardId(cardId)
  }

  // Start editing card name
  const handleStartEdit = (cardId: string, currentName: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingCardId(cardId)
    setEditingName(currentName)
  }

  // Save card name
  const handleSaveCardName = (cardId: string) => {
    if (editingName.trim()) {
      setCards(cards.map(card => 
        card.id === cardId ? { ...card, name: editingName.trim() } : card
      ))
    }
    setEditingCardId(null)
    setEditingName("")
  }

  // Delete card
  const handleDeleteCard = (cardId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCards(cards.filter((card) => card.id !== cardId))
  }

  // Delete image
  const handleDeleteImage = (cardId: string, imageId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCards(
      cards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              images: card.images.filter((img) => img.id !== imageId),
            }
          : card
      )
    )
  }

  // Handle paste from clipboard
  const handlePaste = useCallback(
    async (cardId: string) => {
      try {
        const clipboardItems = await navigator.clipboard.read()
        for (const item of clipboardItems) {
          for (const type of item.types) {
            if (type.startsWith("image/")) {
              const blob = await item.getType(type)
              
              // Convert blob to base64
              const reader = new FileReader()
              reader.onloadend = () => {
                const base64String = reader.result as string
                const newImage: ImageData = {
                  id: Date.now().toString(),
                  url: base64String,
                  name: `Image ${Date.now()}`,
                }
                setCards((prevCards) =>
                  prevCards.map((card) =>
                    card.id === cardId
                      ? { ...card, images: [...card.images, newImage] }
                      : card
                  )
                )
              }
              reader.readAsDataURL(blob)
              break
            }
          }
        }
      } catch (error) {
        console.error("Failed to read clipboard:", error)
      }
    },
    []
  )

  // Handle file selection
  const handleFileSelect = (cardId: string, files: FileList | null) => {
    if (!files) return
    
    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        // Convert file to base64
        const reader = new FileReader()
        reader.onloadend = () => {
          const base64String = reader.result as string
          const newImage: ImageData = {
            id: Date.now().toString() + Math.random(),
            url: base64String,
            name: file.name,
          }
          setCards((prevCards) =>
            prevCards.map((card) =>
              card.id === cardId
                ? { ...card, images: [...card.images, newImage] }
                : card
            )
          )
        }
        reader.readAsDataURL(file)
      }
    })
  }

  // Handle Ctrl+V paste when card popup is open
  useEffect(() => {
    if (!zoomedCardId) return

    const handleKeyDown = async (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault()
        await handlePaste(zoomedCardId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [zoomedCardId, handlePaste])

  // Handle ESC key to close popups
  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Close image zoom first (higher priority)
        if (zoomedImage) {
          setZoomedImage(null)
        }
        // Then close card zoom
        else if (zoomedCardId) {
          setZoomedCardId(null)
        }
      }
    }

    window.addEventListener('keydown', handleEscKey)
    return () => window.removeEventListener('keydown', handleEscKey)
  }, [zoomedImage, zoomedCardId])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Image Card Gallery
          </h1>
          <p className="text-gray-600">
            Tạo cards, paste ảnh và quản lý bộ sưu tập của bạn
          </p>
        </motion.div>

        {/* Search and Add Card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-4 mb-8"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Tìm kiếm card..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => setIsAddCardOpen(true)} className="gap-2">
            <Plus className="w-5 h-5" />
            Thêm Card
          </Button>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredCards.map((card, index) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                layout
              >
                <Card 
                  className="overflow-hidden hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
                  onClick={() => handleCardClick(card.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        {editingCardId === card.id ? (
                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Input
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') handleSaveCardName(card.id)
                                if (e.key === 'Escape') setEditingCardId(null)
                              }}
                              onBlur={() => handleSaveCardName(card.id)}
                              className="h-8 text-lg font-semibold"
                              autoFocus
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleSaveCardName(card.id)}
                            >
                              <Check className="w-4 h-4 text-green-600" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 group/title">
                            <CardTitle className="text-lg">{card.name}</CardTitle>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover/title:opacity-100 transition-opacity"
                              onClick={(e) => handleStartEdit(card.id, card.name, e)}
                            >
                              <Edit2 className="w-3 h-3" />
                            </Button>
                          </div>
                        )}
                        <CardDescription>
                          {card.images.length} ảnh • Click để xem
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDeleteCard(card.id, e)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Images Grid */}
                    <div className="grid grid-cols-2 gap-2">
                      {card.images.slice(0, 4).map((image) => (
                        <motion.div
                          key={image.id}
                          whileHover={{ scale: 1.05 }}
                          className="relative aspect-square rounded-md overflow-hidden"
                        >
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-full object-cover"
                          />
                        </motion.div>
                      ))}
                      {card.images.length === 0 && (
                        <div className="col-span-2 aspect-square flex items-center justify-center bg-gray-100 rounded-md">
                          <div className="text-center text-gray-400">
                            <ImagePlus className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">Click để thêm ảnh</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredCards.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-gray-400 mb-4">
              <ImagePlus className="w-20 h-20 mx-auto mb-4" />
              <p className="text-xl">
                {searchQuery
                  ? "Không tìm thấy card nào"
                  : "Chưa có card nào. Hãy tạo card đầu tiên!"}
              </p>
            </div>
          </motion.div>
        )}

        {/* Add Card Dialog */}
        <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Thêm Card Mới</DialogTitle>
              <DialogDescription>
                Nhập tên cho card của bạn
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Input
                placeholder="Tên card..."
                value={newCardName}
                onChange={(e) => setNewCardName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddCard()}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddCardOpen(false)}>
                Hủy
              </Button>
              <Button onClick={handleAddCard}>Tạo Card</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Card Zoom Popup */}
        <AnimatePresence>
          {zoomedCard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
              onClick={() => setZoomedCardId(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 25 }}
                className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-6 relative">
                  <button
                    onClick={() => setZoomedCardId(null)}
                    className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  {editingCardId === zoomedCard.id ? (
                    <div className="flex items-center gap-3 mb-2">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') handleSaveCardName(zoomedCard.id)
                          if (e.key === 'Escape') setEditingCardId(null)
                        }}
                        className="text-3xl font-bold bg-white/20 border-white/40 text-white placeholder:text-white/60 h-12"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="bg-white/20 hover:bg-white/30"
                        onClick={() => handleSaveCardName(zoomedCard.id)}
                      >
                        <Check className="w-5 h-5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 mb-2 group/header">
                      <h2 className="text-3xl font-bold">{zoomedCard.name}</h2>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStartEdit(zoomedCard.id, zoomedCard.name, e)
                        }}
                        className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors opacity-0 group-hover/header:opacity-100"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <p className="text-white/90">{zoomedCard.images.length} ảnh trong bộ sưu tập</p>
                </div>

                {/* Add Image Section */}
                <div className="px-6 pt-4 pb-3 border-b bg-gray-50">
                  <div className="flex justify-center">
                    <Button
                      variant="default"
                      className="gap-2"
                      onClick={(e) => {
                        e.stopPropagation()
                        const input = document.createElement('input')
                        input.type = 'file'
                        input.multiple = true
                        input.accept = 'image/*'
                        input.onchange = (e) => {
                          const target = e.target as HTMLInputElement
                          handleFileSelect(zoomedCard.id, target.files)
                        }
                        input.click()
                      }}
                    >
                      <ImagePlus className="w-4 h-4" />
                      Chọn ảnh từ máy
                    </Button>
                  </div>
                  <p className="text-xs text-center text-gray-500 mt-2">
                    Hoặc nhấn <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-white border border-gray-300 rounded">Ctrl+V</kbd> để paste ảnh
                  </p>
                </div>

                {/* Images Grid */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-260px)]">
                  {zoomedCard.images.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {zoomedCard.images.map((image) => (
                        <motion.div
                          key={image.id}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group shadow-md"
                          onClick={(e) => {
                            e.stopPropagation()
                            setZoomedImage(image.url)
                          }}
                        >
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Maximize2 className="w-8 h-8 text-white" />
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteImage(zoomedCard.id, image.id, e)
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-400">
                      <ImagePlus className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">Chưa có ảnh nào trong card này</p>
                      <p className="text-sm mt-2">Thêm ảnh bằng các button ở trên hoặc nhấn Ctrl+V</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Image Zoom Modal */}
        <AnimatePresence>
          {zoomedImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4"
              onClick={() => setZoomedImage(null)}
            >
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 rounded-full p-2"
                onClick={() => setZoomedImage(null)}
              >
                <X className="w-6 h-6" />
              </motion.button>
              <motion.img
                src={zoomedImage}
                alt="Zoomed"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                transition={{ type: "spring", damping: 25 }}
                className="max-w-full max-h-full object-contain rounded-lg"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
