"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, Float, useGLTF, Environment, Text } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";

// -----------------------------
// Helper 3D components
// -----------------------------
function NeonSign({ text = "BILAL'S LAB", color = "#39FF14" }) {
  const ref = useRef<any>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) ref.current.material.emissiveIntensity = 1.5 + Math.sin(t * 5) * 0.25;
  });
  return (
    <group>
      <Text
        ref={ref}
        position={[0, 1.8, 0]}
        fontSize={0.4}
        color={color}
        outlineWidth={0.02}
        outlineColor={color}
      >
        {text}
      </Text>
      {/* Soft rectangle “glow” panel behind text */}
      <mesh position={[0, 1.8, -0.03]}>
        <planeGeometry args={[4, 1]} />
        <meshStandardMaterial emissive={color} emissiveIntensity={0.6} opacity={0.15} transparent />
      </mesh>
    </group>
  );
}

function RamenStall() {
  // Placeholder box stack reminiscent of a ramen counter; easily replace with a GLTF later
  return (
    <group>
      {/* Counter */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 1, 1.5]} />
        <meshStandardMaterial color="#1f1f2e" metalness={0.2} roughness={0.6} />
      </mesh>

      {/* Vending machine placeholder */}
      <mesh position={[1.7, 1, -0.4]} castShadow>
        <boxGeometry args={[0.6, 2, 0.6]} />
        <meshStandardMaterial color="#262a52" />
      </mesh>

      {/* TV placeholder */}
      <group position={[-1.4, 1.6, -0.6]}>
        <mesh>
          <boxGeometry args={[0.9, 0.55, 0.05]} />
          <meshStandardMaterial color="#101018" />
        </mesh>
        <mesh position={[0, 0, -0.03]}> 
          <planeGeometry args={[0.82, 0.45]} />
          <meshStandardMaterial emissive="#0ff" emissiveIntensity={0.3} color="#0a0a12" />
        </mesh>
      </group>

      {/* Stools */}
      {[-1.2, -0.2, 0.8, 1.8].map((x, i) => (
        <mesh key={i} position={[x, 0.25, 0.7]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.5, 24]} />
          <meshStandardMaterial color="#33374f" />
        </mesh>
      ))}
    </group>
  );
}

function FloatingLantern({ position = [0, 1, 0] as [number, number, number], label = "Projects", onClick }: { position?: [number, number, number]; label: string; onClick?: () => void; }) {
  const ref = useRef<any>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(t + position[0]) * 0.06;
      ref.current.rotation.y = Math.sin(t) * 0.2;
    }
  });
  return (
    <Float speed={2} rotationIntensity={0.6} floatingRange={[0, 0.12]}>
      <group ref={ref} position={position}>
        <mesh onClick={onClick} castShadow>
          <icosahedronGeometry args={[0.16, 1]} />
          <meshStandardMaterial emissive="#ff8" emissiveIntensity={0.8} color="#4b4b6b" />
        </mesh>
        <Html center distanceFactor={8}>
          <div className="px-2 py-1 rounded-full text-xs bg-white/10 backdrop-blur border border-white/20 text-white">{label}</div>
        </Html>
      </group>
    </Float>
  );
}

function Scene({ onOpen }: { onOpen: (panel: PanelKey) => void }) {
  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[2, 3, 2]} intensity={60} distance={8} color="#ff00ff" />
      <pointLight position={[-2, 3, -2]} intensity={50} distance={8} color="#00ffff" />

      <group position={[0, 0, 0]}>
        <RamenStall />
        <NeonSign text="ASTRYX LAB" />
      </group>

      {/* Interactive floating “hotspots” */}
      <FloatingLantern position={[-1.6, 1.3, 0.8]} label="Projects" onClick={() => onOpen("projects")} />
      <FloatingLantern position={[0, 1.3, -1]} label="About" onClick={() => onOpen("about")} />
      <FloatingLantern position={[1.6, 1.3, 0.4]} label="Contact" onClick={() => onOpen("contact")} />

      <Environment preset="city" />
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2.05} minDistance={3} maxDistance={6} />
    </>
  );
}

// -----------------------------
// UI overlay
// -----------------------------

type PanelKey = "projects" | "about" | "contact" | null;

function Overlay({ open, setOpen }: { open: PanelKey; setOpen: (k: PanelKey) => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key={open}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center p-4"
          onClick={() => setOpen(null)}
        >
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            className="w-full max-w-3xl rounded-2xl bg-gradient-to-b from-zinc-900 to-zinc-800 border border-white/10 shadow-xl p-6 text-white relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(null)}
              className="absolute top-3 right-3 rounded-full border border-white/10 hover:bg-white/10 px-3 py-1"
            >
              ✕
            </button>

            {open === "projects" && <ProjectsPanel />}
            {open === "about" && <AboutPanel />}
            {open === "contact" && <ContactPanel />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs px-2 py-1 rounded-full border border-white/15 bg-white/5">{children}</span>
  );
}

function ProjectsPanel() {
  const projects = useMemo(
    () => [
      { title: "Gym Attendance SaaS", stack: ["Next.js", "TRPC", "Postgres"], href: "#" },
      { title: "MotorInc Media Picker", stack: ["React Native", "Reanimated", "MMKV"], href: "#" },
      { title: "Masjid Finder", stack: ["Expo", "Maps", "Supabase"], href: "#" },
    ],
    []
  );
  return (
    <div>
      <h3 className="text-2xl font-semibold mb-2">Projects</h3>
      <p className="text-sm opacity-80 mb-4">Interactive vending-machine vibe. Click a card to open details.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projects.map((p, i) => (
          <a key={i} href={p.href} className="group block rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-4 transition">
            <div className="text-lg font-medium mb-2 group-hover:translate-x-0.5 transition">{p.title}</div>
            <div className="flex gap-2 flex-wrap">{p.stack.map((s) => <Badge key={s}>{s}</Badge>)}</div>
          </a>
        ))}
      </div>
    </div>
  );
}

function AboutPanel() {
  return (
    <div>
      <h3 className="text-2xl font-semibold mb-2">About</h3>
      <p className="text-sm opacity-80">
        React / React Native developer (4+ yrs). Building delightful mobile apps and web experiences.
        Passionate about performance, animations, and product polish.
      </p>
      <div className="mt-4 flex gap-2 flex-wrap">
        {[
          "React Native",
          "Expo",
          "TypeScript",
          "Next.js",
          "Framer Motion",
          "R3F / Drei",
          "Supabase",
          "Tailwind CSS",
        ].map((s) => (
          <Badge key={s}>{s}</Badge>
        ))}
      </div>
    </div>
  );
}

function ContactPanel() {
  return (
    <div>
      <h3 className="text-2xl font-semibold mb-3">Contact</h3>
      <div className="space-y-2 text-sm">
        <a href="mailto:hi@bilalansari.in" className="underline">hi@bilalansari.in</a>
        <div>LinkedIn • GitHub • X</div>
      </div>
      <form className="mt-4 grid grid-cols-1 gap-3">
        <input className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-white/30" placeholder="Your email"/>
        <textarea className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none min-h-[100px] focus:border-white/30" placeholder="Tell me about your project"/>
        <button type="button" className="rounded-xl border border-white/10 bg-white/10 hover:bg-white/20 px-4 py-2 w-fit">Send</button>
      </form>
    </div>
  );
}

// -----------------------------
// Main Page
// -----------------------------
export default function Portfolio3D() {
  const [open, setOpen] = useState<PanelKey>(null);

  return (
    <div className="min-h-screen text-white bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-zinc-900 to-black">
      {/* Top Nav */}
      <header className="fixed top-0 inset-x-0 z-50">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-3 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold tracking-wide">Astryx Lab</span>
          </div>
          <nav className="hidden sm:flex items-center gap-4 text-sm opacity-80">
            <a className="hover:opacity-100" href="#projects">Projects</a>
            <a className="hover:opacity-100" href="#about">About</a>
            <a className="hover:opacity-100" href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      {/* Hero / Canvas */}
      <section className="relative h-[100dvh]">
        <Canvas shadows camera={{ position: [0, 1.6, 4.5], fov: 50 }}>
          <color attach="background" args={["#05060a"]} />
          <Suspense fallback={<Html center><div className="text-white/70">Cooking your ramen...</div></Html>}>
            <Scene onOpen={setOpen} />
          </Suspense>
        </Canvas>

        {/* Bottom CTA */}
        <div className="absolute bottom-6 inset-x-0 flex justify-center z-10">
          <motion.button
            onClick={() => setOpen("projects")}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-5 py-2 text-sm backdrop-blur"
          >
            Explore Projects ↓
          </motion.button>
        </div>
      </section>

      {/* Anchor sections for SEO + deep links */}
      <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-semibold mb-4">Featured Work</h2>
        <p className="opacity-80 mb-8">A quick, scrollable list mirrors the 3D layer above.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map((i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-lg font-medium mb-1">Project #{i}</div>
              <div className="text-xs opacity-70">React • RN • TypeScript</div>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-semibold mb-4">About</h2>
        <p className="opacity-80 max-w-2xl">Full‑stack mobile & web dev. I specialise in animated, performant experiences using RN/Expo and Next.js. This starter swaps in your GLTF ramen‑shop scene when ready.</p>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-semibold mb-6">Let’s build something</h2>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <input className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-white/30" placeholder="Your name"/>
          <input className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-white/30" placeholder="Email"/>
          <textarea className="md:col-span-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none min-h-[120px] focus:border-white/30" placeholder="What do you need?"/>
          <button className="md:col-span-2 rounded-xl border border-white/10 bg-white/10 hover:bg-white/20 px-4 py-2 w-fit">Send message</button>
        </form>
      </section>

      <Overlay open={open} setOpen={setOpen} />

      <footer className="border-t border-white/10 py-6 text-center opacity-70 text-sm">© {new Date().getFullYear()} Astryx Lab — Built with R3F + Tailwind</footer>
    </div>
  );
}

// -----------------------------
// Notes to Integrate
// 1) Install deps: npm i three @react-three/fiber @react-three/drei framer-motion tailwindcss postcss autoprefixer
// 2) If using Next.js (recommended), add <Portfolio3D/> inside app/page.tsx and set up Tailwind per docs.
// 3) Replace placeholders with a GLTF scene exported from Blender, or compose more detailed geometries.
// 4) Add real project links and analytics/SEO tags.
