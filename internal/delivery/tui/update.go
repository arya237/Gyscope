package tui

import (
	"fmt"
	"os/exec"
	"runtime"
	"time"

	tea "charm.land/bubbletea/v2"
)

type systemTickMsg struct{}
type browserOpenedMsg struct{ err error }
type clearStatusMsg struct{}

func tickCmd() tea.Cmd {
	return tea.Tick(time.Second, func(t time.Time) tea.Msg {
		return systemTickMsg{}
	})
}

func clearStatusCmd() tea.Cmd {
	return tea.Tick(3*time.Second, func(t time.Time) tea.Msg {
		return clearStatusMsg{}
	})
}

func openBrowserCmd(url string) tea.Cmd {
	return func() tea.Msg {
		var cmd *exec.Cmd
		switch runtime.GOOS {
		case "linux":
			cmd = exec.Command("xdg-open", url)
		case "darwin":
			cmd = exec.Command("open", url)
		case "windows":
			cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
		default:
			return browserOpenedMsg{err: fmt.Errorf("unsupported OS: %s", runtime.GOOS)}
		}

		// خروجی مرورگر روی ترمینال چاپ نشود
		cmd.Stdout = nil
		cmd.Stderr = nil

		if err := cmd.Start(); err != nil {
			return browserOpenedMsg{err: err}
		}

		// جلوگیری از باقی ماندن zombie process در لینوکس
		go cmd.Wait()

		return browserOpenedMsg{err: nil}
	}
}

func (m Model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
	switch msg := msg.(type) {

	case tea.WindowSizeMsg:
		m.width = msg.Width
		m.height = msg.Height
		return m, nil

	case systemTickMsg:
		snapshot := m.snapshotReader.Snapshot()

		m.cpu = snapshot.CPU
		m.memory = snapshot.Memory
		m.disk = snapshot.Disk
		m.gpus = snapshot.GPUs
		m.processes = snapshot.Processes
		m.network = snapshot.Network

		return m, tickCmd()

	case browserOpenedMsg:
		if msg.err != nil {
			m.statusMsg = fmt.Sprintf("Couldn't open browser — open %s manually", m.webURL)
		} else {
			m.statusMsg = fmt.Sprintf("Opened %s in browser", m.webURL)
		}
		return m, clearStatusCmd()

	case clearStatusMsg:
		m.statusMsg = ""
		return m, nil

	case tea.KeyPressMsg:
		switch msg.String() {
		case "q", "ctrl+c":
			return m, tea.Quit
		case "o":
			if m.webURL != "" {
				return m, openBrowserCmd(m.webURL)
			}
		}
	}

	return m, nil
}
